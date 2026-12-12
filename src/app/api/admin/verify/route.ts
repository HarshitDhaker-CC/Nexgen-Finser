import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'crypto';
import { z } from 'zod';
import { getAdminSessionContext, verifySameOrigin } from '@/lib/adminAuth';
import {
  createSupabaseServerClient,
  isLegacyAuthAllowed,
  isSupabaseAuthConfigured,
  resolveAdminRole,
} from '@/lib/supabaseAuth';
import { recordActivity } from '@/lib/activityLog';

export const runtime = 'nodejs';

const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = attempts.get(ip);
  if (!record || now > record.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (record.count >= MAX_ATTEMPTS) return false;
  record.count++;
  return true;
}

function signLegacyToken(timestamp: number, pw: string): string {
  const payload = String(timestamp);
  const mac = createHmac('sha256', pw).update(payload).digest('base64url');
  return `${Buffer.from(payload).toString('base64url')}.${mac}`;
}

export async function GET() {
  const ctx = await getAdminSessionContext();

  if (!ctx.authenticated) {
    return Response.json(
      {
        authenticated: false,
        authMode: ctx.authMode,
      },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  return Response.json(
    {
      authenticated: true,
      authMode: ctx.authMode,
      role: ctx.role,
      mfaRequired: ctx.mfaRequired,
      mfaEnrolled: ctx.mfaEnrolled,
      aal: ctx.aal ?? null,
      expiresAt: ctx.expiresAt ?? null,
      email: ctx.email ?? null,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: NextRequest) {
  const originError = verifySameOrigin(req);
  if (originError) return originError;

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!checkRateLimit(ip)) {
    return Response.json(
      { success: false, error: 'Too many attempts. Try again later.' },
      { status: 429, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ success: false, error: 'Invalid request body' }, { status: 400 });
  }

  // ── Mode 1: Supabase Auth (super_admin or business_admin) ────────────────
  if (isSupabaseAuthConfigured()) {
    const parsed = z
      .object({
        email: z.string().email().max(254).trim().toLowerCase(),
        password: z.string().min(1).max(200),
      })
      .safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { success: false, error: 'Email and password are required.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    try {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      const role = resolveAdminRole(data.user?.id);
      if (error || !data.user || !role) {
        if (data.user && !role) {
          await supabase.auth.signOut({ scope: 'local' });
        }
        await recordActivity({
          eventType: 'admin_login_failed',
          actorId: data.user?.id || 'unknown',
          actorRole: 'unknown',
          targetType: 'auth',
          ipAddress: ip,
          metadata: { authMode: 'supabase' },
        });
        return Response.json(
          { success: false, error: 'Invalid credentials.' },
          { status: 401, headers: { 'Cache-Control': 'no-store' } }
        );
      }

      const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      const currentLevel = aalData?.currentLevel ?? 'aal1';
      const nextLevel = aalData?.nextLevel ?? 'aal1';
      const mfaEnrolled = nextLevel === 'aal2';
      const mfaRequired = mfaEnrolled && currentLevel !== 'aal2';

      await recordActivity({
        eventType: 'admin_login_success',
        actorId: data.user.id,
        actorRole: role,
        targetType: 'auth',
        ipAddress: ip,
        metadata: { authMode: 'supabase', aal: currentLevel, mfaRequired },
      });

      return Response.json(
        {
          success: true,
          authMode: 'supabase',
          role,
          mfaRequired,
          mfaEnrolled,
          aal: currentLevel,
        },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    } catch {
      return Response.json(
        { success: false, error: 'The system is temporarily unavailable. Please try again.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      );
    }
  }

  // ── Mode 2: Controlled Development-Only Legacy Fallback (super_admin) ────
  if (isLegacyAuthAllowed()) {
    const password = (body as { password?: unknown })?.password;
    if (typeof password !== 'string' || !password) {
      return Response.json({ success: false, error: 'Password required' }, { status: 400 });
    }

    const correct = process.env.ADMIN_PASSWORD!;
    const correctBuf = Buffer.from(correct, 'utf8');
    const inputBuf = Buffer.from(password, 'utf8');
    const isCorrect =
      correctBuf.length === inputBuf.length && timingSafeEqual(correctBuf, inputBuf);

    if (!isCorrect) {
      await recordActivity({
        eventType: 'admin_login_failed',
        actorId: 'legacy_dev_admin',
        actorRole: 'super_admin',
        targetType: 'auth',
        ipAddress: ip,
        metadata: { authMode: 'legacy_dev' },
      });
      return Response.json(
        { success: false, error: 'Invalid credentials.' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const token = signLegacyToken(Date.now(), correct);
    const cookieStore = await cookies();
    cookieStore.set('nexgen_admin_session', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'strict',
      path: '/',
      maxAge: 8 * 60 * 60,
    });

    await recordActivity({
      eventType: 'admin_login_success',
      actorId: 'legacy_dev_admin',
      actorRole: 'super_admin',
      targetType: 'auth',
      ipAddress: ip,
      metadata: { authMode: 'legacy_dev' },
    });

    return Response.json(
      {
        success: true,
        authMode: 'legacy_dev',
        role: 'super_admin',
        mfaRequired: false,
        mfaEnrolled: false,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }

  return Response.json(
    { success: false, error: 'Admin authentication is not configured on this server.' },
    { status: 503, headers: { 'Cache-Control': 'no-store' } }
  );
}
