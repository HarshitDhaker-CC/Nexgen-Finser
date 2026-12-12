import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { getAdminSessionContext, verifySameOrigin } from '@/lib/adminAuth';
import { createSupabaseServerClient, isSupabaseAuthConfigured } from '@/lib/supabaseAuth';
import { recordActivity } from '@/lib/activityLog';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const ctx = await getAdminSessionContext();

  if (isSupabaseAuthConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      // Global scope revokes refresh tokens across sessions for single-admin security
      await supabase.auth.signOut({ scope: 'global' });
    } catch {
      // Proceed to clear legacy cookie regardless
    }
  }

  const cookieStore = await cookies();
  cookieStore.set('nexgen_admin_session', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });

  if (ctx.authenticated && ctx.actorId) {
    await recordActivity({
      eventType: 'admin_logout',
      actorId: ctx.actorId,
      actorRole: ctx.role ?? 'unknown',
      targetType: 'auth',
      ipAddress: ip,
    });
  }

  return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
}
