import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import {
  getSupabasePublicUrl,
  getSupabasePublishableKey,
  isSupabaseAuthConfigured,
} from '@/lib/supabaseAuth';

/**
 * Next.js 16 Proxy:
 * - Refreshes Supabase SSR auth cookies on /admin* and /api/admin/* routes.
 * - Enforces private Cache-Control: no-store on all administrative responses.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  if (isSupabaseAuthConfigured()) {
    const url = getSupabasePublicUrl()!;
    const key = getSupabasePublishableKey()!;

    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    await supabase.auth.getUser();
  }

  response.headers.set('Cache-Control', 'no-store, private');
  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
