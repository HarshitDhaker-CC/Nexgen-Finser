import { describe, it, expect, vi, afterEach } from 'vitest';
import { createHmac } from 'crypto';
import { NextRequest } from 'next/server';
import {
  parseAdminToken,
  verifyAdminToken,
  verifySameOrigin,
  requireAdmin,
  requireSuperAdmin,
} from '../adminAuth';
import * as supabaseAuth from '../supabaseAuth';

const SUPER_UUID = '11111111-1111-1111-1111-111111111111';
const BUSINESS_UUID = '22222222-2222-2222-2222-222222222222';
const STRANGER_UUID = '33333333-3333-3333-3333-333333333333';

describe('Admin Token Verification', () => {
  it('validates a freshly signed token and rejects tampered or expired tokens', () => {
    const prevPw = process.env.ADMIN_PASSWORD;
    try {
      process.env.ADMIN_PASSWORD = 'test_admin_secret_12345';
      const ts = String(Date.now());
      const mac = createHmac('sha256', process.env.ADMIN_PASSWORD).update(ts).digest('base64url');
      const token = `${Buffer.from(ts).toString('base64url')}.${mac}`;

      expect(verifyAdminToken(token)).toBe(true);
      const parsed = parseAdminToken(token);
      expect(parsed.valid).toBe(true);
      expect(parsed.expiresAt).toBeDefined();

      expect(verifyAdminToken(`${token}tamper`)).toBe(false);

      const oldTs = String(Date.now() - 9 * 60 * 60 * 1000);
      const oldMac = createHmac('sha256', process.env.ADMIN_PASSWORD).update(oldTs).digest('base64url');
      const oldToken = `${Buffer.from(oldTs).toString('base64url')}.${oldMac}`;
      expect(verifyAdminToken(oldToken)).toBe(false);
    } finally {
      if (prevPw !== undefined) process.env.ADMIN_PASSWORD = prevPw;
      else delete process.env.ADMIN_PASSWORD;
    }
  });
});

describe('Two-Role Single-Business Auth & Authorization', () => {
  const snapshot = { ...process.env };

  afterEach(() => {
    process.env = { ...snapshot };
    vi.restoreAllMocks();
  });

  function setValidSupabaseEnv() {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test';
    process.env.SUPER_ADMIN_USER_ID = SUPER_UUID;
    process.env.BUSINESS_ADMIN_USER_ID = BUSINESS_UUID;
  }

  it('rejects duplicate SUPER_ADMIN_USER_ID and BUSINESS_ADMIN_USER_ID', () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test';
    process.env.SUPER_ADMIN_USER_ID = SUPER_UUID;
    process.env.BUSINESS_ADMIN_USER_ID = SUPER_UUID;

    expect(supabaseAuth.isSupabaseAuthConfigured()).toBe(false);
    expect(supabaseAuth.resolveAdminRole(SUPER_UUID)).toBeNull();
  });

  it('rejects secret keys in NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, mismatched URLs, and invalid UUIDs', () => {
    setValidSupabaseEnv();
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'sb_secret_accidental_leak';
    expect(supabaseAuth.getSupabasePublishableKey()).toBeUndefined();
    expect(supabaseAuth.isSupabaseAuthConfigured()).toBe(false);

    setValidSupabaseEnv();
    process.env.SUPABASE_URL = 'https://other.supabase.co';
    expect(supabaseAuth.getSupabasePublicUrl()).toBeUndefined();
    expect(supabaseAuth.isSupabaseAuthConfigured()).toBe(false);

    setValidSupabaseEnv();
    delete process.env.SUPABASE_URL;
    process.env.SUPER_ADMIN_USER_ID = 'not-a-uuid';
    expect(supabaseAuth.isSupabaseAuthConfigured()).toBe(false);
  });

  it('resolves distinct super_admin and business_admin roles and rejects strangers', () => {
    setValidSupabaseEnv();
    expect(supabaseAuth.isSupabaseAuthConfigured()).toBe(true);
    expect(supabaseAuth.resolveAdminRole(SUPER_UUID)).toBe('super_admin');
    expect(supabaseAuth.resolveAdminRole(BUSINESS_UUID)).toBe('business_admin');
    expect(supabaseAuth.resolveAdminRole(STRANGER_UUID)).toBeNull();
  });

  it('strictly prohibits legacy ADMIN_PASSWORD in production and when Supabase Auth is configured', () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'production';
    process.env.ALLOW_LEGACY_ADMIN_AUTH = 'true';
    process.env.ADMIN_PASSWORD = 'some_password';
    expect(supabaseAuth.isLegacyAuthAllowed()).toBe(false);

    (process.env as Record<string, string | undefined>).NODE_ENV = 'development';
    setValidSupabaseEnv();
    expect(supabaseAuth.isLegacyAuthAllowed()).toBe(false);
  });

  it('enforces requireAdmin, requireSuperAdmin, and AAL2 MFA using mocked Supabase sessions', async () => {
    setValidSupabaseEnv();

    const mockAuth = (userId: string | null, currentLevel: string, nextLevel: string) => {
      vi.spyOn(supabaseAuth, 'createSupabaseServerClient').mockResolvedValue({
        auth: {
          getUser: async () => ({
            data: { user: userId ? { id: userId, email: 'user@nexgenfinser.com' } : null },
            error: null,
          }),
          mfa: {
            getAuthenticatorAssuranceLevel: async () => ({
              data: { currentLevel, nextLevel },
              error: null,
            }),
          },
        },
      } as never);
    };

    // 1. Unauthorized Supabase user rejected with 401
    mockAuth(STRANGER_UUID, 'aal2', 'aal2');
    expect((await requireAdmin())?.status).toBe(401);
    expect((await requireSuperAdmin())?.status).toBe(401);

    // 2. Business admin at AAL1 when MFA is enrolled is blocked with 403
    mockAuth(BUSINESS_UUID, 'aal1', 'aal2');
    expect((await requireAdmin())?.status).toBe(403);

    // 3. Business admin at AAL2 passes requireAdmin, but is rejected (403) from requireSuperAdmin
    mockAuth(BUSINESS_UUID, 'aal2', 'aal2');
    expect(await requireAdmin()).toBeNull();
    expect((await requireSuperAdmin())?.status).toBe(403);

    // 4. Super admin at AAL2 passes both requireAdmin and requireSuperAdmin
    mockAuth(SUPER_UUID, 'aal2', 'aal2');
    expect(await requireAdmin()).toBeNull();
    expect(await requireSuperAdmin()).toBeNull();
  });

  it('rejects cross-origin state-changing requests with 403', () => {
    const evilReq = new NextRequest('https://nexgenfinser.com/api/admin/verify', {
      method: 'POST',
      headers: { host: 'nexgenfinser.com', origin: 'https://evil.example' },
    });
    expect(verifySameOrigin(evilReq)?.status).toBe(403);

    const sameReq = new NextRequest('https://nexgenfinser.com/api/admin/verify', {
      method: 'POST',
      headers: { host: 'nexgenfinser.com', origin: 'https://nexgenfinser.com' },
    });
    expect(verifySameOrigin(sameReq)).toBeNull();
  });
});
