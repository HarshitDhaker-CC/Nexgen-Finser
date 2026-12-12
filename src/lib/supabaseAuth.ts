import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export type AdminRole = 'super_admin' | 'business_admin';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function getSupabasePublicUrl(): string | undefined {
  const pubUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const srvUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
  if (pubUrl && srvUrl && pubUrl !== srvUrl) {
    console.error('[Security] NEXT_PUBLIC_SUPABASE_URL and SUPABASE_URL do not match.');
    return undefined;
  }
  return pubUrl || srvUrl || undefined;
}

export function getSupabasePublishableKey(): string | undefined {
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!key) return undefined;
  if (key.startsWith('sb_secret_')) {
    console.error('[Security] NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must not contain a secret key.');
    return undefined;
  }
  return key;
}

export function getSuperAdminUserId(): string | undefined {
  const id = process.env.SUPER_ADMIN_USER_ID?.trim();
  return id && UUID_REGEX.test(id) ? id : undefined;
}

export function getBusinessAdminUserId(): string | undefined {
  const id = process.env.BUSINESS_ADMIN_USER_ID?.trim();
  return id && UUID_REGEX.test(id) ? id : undefined;
}

/**
 * Validates that both distinct immutable administrator user IDs and Supabase Auth
 * public credentials are configured. Fails securely if IDs are missing or identical.
 */
export function isSupabaseAuthConfigured(): boolean {
  const url = getSupabasePublicUrl();
  const key = getSupabasePublishableKey();
  const superId = getSuperAdminUserId();
  const businessId = getBusinessAdminUserId();

  if (!url || !key || !superId || !businessId) {
    return false;
  }
  if (superId === businessId) {
    return false;
  }
  return true;
}

/**
 * Resolves the verified administrative role strictly from the server-configured
 * immutable Supabase Auth user IDs. Never trusts client metadata or request data.
 */
export function resolveAdminRole(userId: string | undefined | null): AdminRole | null {
  if (!userId) return null;
  const superId = getSuperAdminUserId();
  const businessId = getBusinessAdminUserId();
  if (!superId || !businessId || superId === businessId) return null;

  if (userId === superId) return 'super_admin';
  if (userId === businessId) return 'business_admin';
  return null;
}

/**
 * Legacy ADMIN_PASSWORD authentication is strictly prohibited in production
 * and automatically disabled once Supabase Auth is configured.
 */
export function isLegacyAuthAllowed(): boolean {
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL === '1') {
    return false;
  }
  if (isSupabaseAuthConfigured()) {
    return false;
  }
  return (
    process.env.ALLOW_LEGACY_ADMIN_AUTH === 'true' &&
    Boolean(process.env.ADMIN_PASSWORD)
  );
}

export async function createSupabaseServerClient() {
  const url = getSupabasePublicUrl();
  const key = getSupabasePublishableKey();
  if (!url || !key) {
    throw new Error('Supabase Auth public configuration is missing');
  }

  const cookieStore = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Safe to ignore when called from Server Components; proxy.ts handles refresh.
        }
      },
    },
  });
}
