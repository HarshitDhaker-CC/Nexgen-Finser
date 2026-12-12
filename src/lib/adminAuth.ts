/**
 * Centralized role-aware administrative authentication & CSRF helper.
 * Supports two fixed roles: 'super_admin' (Developer) and 'business_admin' (Owner),
 * resolved strictly from immutable server-side Supabase Auth user IDs.
 */
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import {
  type AdminRole,
  createSupabaseServerClient,
  isLegacyAuthAllowed,
  isSupabaseAuthConfigured,
  resolveAdminRole,
} from './supabaseAuth';

const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

export function parseAdminToken(token: string): { valid: boolean; expiresAt?: string } {
  try {
    const pw = process.env.ADMIN_PASSWORD;
    if (!pw) return { valid: false };
    const [payloadB64, mac] = token.split('.');
    if (!payloadB64 || !mac) return { valid: false };
    const payload = Buffer.from(payloadB64, 'base64url').toString();
    const timestamp = parseInt(payload, 10);
    if (isNaN(timestamp)) return { valid: false };
    if (Date.now() - timestamp > SESSION_TTL_MS) return { valid: false };
    const expected = createHmac('sha256', pw).update(payload).digest('base64url');
    const macBuf = Buffer.from(mac);
    const expectedBuf = Buffer.from(expected);
    if (macBuf.length !== expectedBuf.length) return { valid: false };
    if (!timingSafeEqual(macBuf, expectedBuf)) return { valid: false };
    return { valid: true, expiresAt: new Date(timestamp + SESSION_TTL_MS).toISOString() };
  } catch {
    return { valid: false };
  }
}

export function verifyAdminToken(token: string): boolean {
  return parseAdminToken(token).valid;
}

export interface AdminSessionContext {
  authenticated: boolean;
  authMode: 'supabase' | 'legacy_dev' | 'unconfigured';
  role: AdminRole | null;
  actorId: string;
  email?: string;
  aal?: string | null;
  nextAal?: string | null;
  mfaRequired: boolean;
  mfaEnrolled: boolean;
  expiresAt?: string | null;
}

export async function getAdminSessionContext(): Promise<AdminSessionContext> {
  if (isSupabaseAuthConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data: { user }, error } = await supabase.auth.getUser();
      const role = resolveAdminRole(user?.id);
      if (error || !user || !role) {
        return {
          authenticated: false,
          authMode: 'supabase',
          role: null,
          actorId: '',
          mfaRequired: false,
          mfaEnrolled: false,
        };
      }

      const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      const currentLevel = aalData?.currentLevel ?? 'aal1';
      const nextLevel = aalData?.nextLevel ?? 'aal1';
      const mfaEnrolled = nextLevel === 'aal2';
      const mfaRequired = mfaEnrolled && currentLevel !== 'aal2';

      return {
        authenticated: true,
        authMode: 'supabase',
        role,
        actorId: user.id,
        email: user.email ?? undefined,
        aal: currentLevel,
        nextAal: nextLevel,
        mfaRequired,
        mfaEnrolled,
        expiresAt: null,
      };
    } catch {
      return {
        authenticated: false,
        authMode: 'supabase',
        role: null,
        actorId: '',
        mfaRequired: false,
        mfaEnrolled: false,
      };
    }
  }

  if (isLegacyAuthAllowed()) {
    const cookieStore = await cookies();
    const token = cookieStore.get('nexgen_admin_session')?.value;
    const parsed = token ? parseAdminToken(token) : { valid: false };
    return {
      authenticated: parsed.valid,
      authMode: 'legacy_dev',
      role: parsed.valid ? 'super_admin' : null,
      actorId: parsed.valid ? 'legacy_dev_admin' : '',
      mfaRequired: false,
      mfaEnrolled: false,
      expiresAt: parsed.expiresAt ?? null,
    };
  }

  return {
    authenticated: false,
    authMode: 'unconfigured',
    role: null,
    actorId: '',
    mfaRequired: false,
    mfaEnrolled: false,
  };
}

/**
 * Requires an authenticated 'super_admin' OR 'business_admin' session.
 * Enforces TOTP AAL2 when MFA is enrolled unless allowAal1ForMfaSetup is set.
 */
export async function requireAdmin(options?: {
  allowAal1ForMfaSetup?: boolean;
}): Promise<Response | null> {
  const ctx = await getAdminSessionContext();

  if (ctx.authMode === 'unconfigured') {
    return Response.json(
      { error: 'Admin authentication is not configured on this server.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (!ctx.authenticated || !ctx.role) {
    return Response.json(
      { error: 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (ctx.mfaRequired && !options?.allowAal1ForMfaSetup) {
    return Response.json(
      { error: 'Two-factor authentication verification required', mfaRequired: true },
      { status: 403, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  return null;
}

/**
 * Requires an authenticated 'super_admin' (Developer) session.
 * Rejects 'business_admin' with HTTP 403 Forbidden.
 */
export async function requireSuperAdmin(options?: {
  allowAal1ForMfaSetup?: boolean;
}): Promise<Response | null> {
  const baseError = await requireAdmin(options);
  if (baseError) return baseError;

  const ctx = await getAdminSessionContext();
  if (ctx.role !== 'super_admin') {
    return Response.json(
      { error: 'Forbidden — Developer administrator access required.' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  return null;
}

// Backward-compatible alias
export const requireAdminAuth = requireAdmin;

/**
 * Verify that state-changing requests with an Origin header match the request Host.
 */
export function verifySameOrigin(request: NextRequest): Response | null {
  const origin = request.headers.get('origin');
  if (!origin) return null;
  const host = request.headers.get('host');
  if (!host) return null;
  try {
    const originHost = new URL(origin).host;
    if (originHost !== host) {
      return Response.json({ success: false, error: 'Invalid request origin' }, { status: 403 });
    }
  } catch {
    return Response.json({ success: false, error: 'Invalid request origin' }, { status: 403 });
  }
  return null;
}
