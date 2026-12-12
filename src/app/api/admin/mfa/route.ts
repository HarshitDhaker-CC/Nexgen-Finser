import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getAdminSessionContext, requireAdminAuth, verifySameOrigin } from '@/lib/adminAuth';
import { createSupabaseServerClient, isSupabaseAuthConfigured } from '@/lib/supabaseAuth';
import { recordActivity } from '@/lib/activityLog';

export const runtime = 'nodejs';

export async function GET() {
  const authError = await requireAdminAuth({ allowAal1ForMfaSetup: true });
  if (authError) return authError;

  if (!isSupabaseAuthConfigured()) {
    return Response.json(
      {
        supported: false,
        factors: [],
        currentLevel: null,
        nextLevel: null,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const supabase = await createSupabaseServerClient();
  const [{ data: factorsData, error: factorsErr }, { data: aalData }] = await Promise.all([
    supabase.auth.mfa.listFactors(),
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
  ]);

  if (factorsErr) {
    return Response.json({ error: 'Unable to load MFA factors' }, { status: 500 });
  }

  const safeFactors = (factorsData?.totp || []).map((f) => ({
    id: f.id,
    friendlyName: f.friendly_name || 'Authenticator App',
    status: f.status,
    createdAt: f.created_at,
  }));

  return Response.json(
    {
      supported: true,
      factors: safeFactors,
      currentLevel: aalData?.currentLevel ?? 'aal1',
      nextLevel: aalData?.nextLevel ?? 'aal1',
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

const mfaActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('enroll'),
    friendlyName: z.string().trim().min(1).max(60).optional(),
  }),
  z.object({
    action: z.literal('challenge_verify'),
    factorId: z.string().min(1),
    code: z.string().trim().regex(/^\d{6}$/, 'Enter a 6-digit verification code'),
  }),
  z.object({
    action: z.literal('unenroll'),
    factorId: z.string().min(1),
  }),
]);

export async function POST(request: NextRequest) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  if (!isSupabaseAuthConfigured()) {
    return Response.json(
      { success: false, error: 'TOTP MFA requires Supabase Auth configuration.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = mfaActionSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { success: false, error: parsed.error.issues[0]?.message || 'Invalid MFA request' },
      { status: 400 }
    );
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const payload = parsed.data;

  // Unenrolling an active factor requires full AAL2 verification
  const authError = await requireAdminAuth({
    allowAal1ForMfaSetup: payload.action !== 'unenroll',
  });
  if (authError) return authError;

  const ctx = await getAdminSessionContext();
  const supabase = await createSupabaseServerClient();

  if (payload.action === 'enroll') {
    // Prevent enrolling a second factor if one is already verified at AAL1
    if (ctx.mfaEnrolled && ctx.aal !== 'aal2') {
      return Response.json(
        { success: false, error: 'Verify your existing authenticator factor first.' },
        { status: 403 }
      );
    }

    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: payload.friendlyName || 'Nexgen Finser Admin',
    });

    if (error || !data) {
      return Response.json(
        { success: false, error: 'Unable to initiate TOTP enrollment.' },
        { status: 400 }
      );
    }

    await recordActivity({
      eventType: 'mfa_enrolled',
      actorId: ctx.actorId,
      actorRole: ctx.role ?? 'unknown',
      targetType: 'mfa',
      targetId: data.id,
      ipAddress: ip,
    });

    return Response.json(
      {
        success: true,
        factorId: data.id,
        qrCode: data.totp.qr_code,
        uri: data.totp.uri,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (payload.action === 'challenge_verify') {
    const { data: challengeData, error: challengeErr } = await supabase.auth.mfa.challenge({
      factorId: payload.factorId,
    });
    if (challengeErr || !challengeData) {
      return Response.json(
        { success: false, error: 'Unable to create MFA challenge.' },
        { status: 400 }
      );
    }

    const { error: verifyErr } = await supabase.auth.mfa.verify({
      factorId: payload.factorId,
      challengeId: challengeData.id,
      code: payload.code,
    });

    if (verifyErr) {
      return Response.json(
        { success: false, error: 'Invalid or expired verification code.' },
        { status: 401 }
      );
    }

    await recordActivity({
      eventType: 'mfa_verified',
      actorId: ctx.actorId,
      actorRole: ctx.role ?? 'unknown',
      targetType: 'mfa',
      targetId: payload.factorId,
      ipAddress: ip,
    });

    return Response.json({ success: true, aal: 'aal2' }, { headers: { 'Cache-Control': 'no-store' } });
  }

  // action === 'unenroll'
  const { error: unenrollErr } = await supabase.auth.mfa.unenroll({
    factorId: payload.factorId,
  });
  if (unenrollErr) {
    return Response.json(
      { success: false, error: 'Unable to remove MFA factor.' },
      { status: 400 }
    );
  }

  await recordActivity({
    eventType: 'mfa_unenrolled',
    actorId: ctx.actorId,
    actorRole: ctx.role ?? 'unknown',
    targetType: 'mfa',
    targetId: payload.factorId,
    ipAddress: ip,
  });

  return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
}
