import { requireAdmin, getAdminSessionContext } from '@/lib/adminAuth';
import {
  AMFI_ARN,
  AMFI_TAGLINE,
  BUSINESS_ADDRESS,
  BUSINESS_EMAIL,
  BUSINESS_PHONE,
} from '@/lib/constants';

export const runtime = 'nodejs';

/**
 * GET /api/admin/settings — Business & personal account security settings
 * accessible to both super_admin and business_admin (zero technical secrets).
 */
export async function GET() {
  const authError = await requireAdmin({ allowAal1ForMfaSetup: true });
  if (authError) return authError;

  const ctx = await getAdminSessionContext();

  return Response.json(
    {
      role: ctx.role,
      authMode: ctx.authMode,
      adminEmail: ctx.email ?? null,
      mfaEnrolled: ctx.mfaEnrolled,
      aal: ctx.aal ?? null,
      sessionExpiresAt: ctx.expiresAt || null,
      businessProfile: {
        firmName: 'Nexgen Finser',
        tagline: AMFI_TAGLINE,
        arn: AMFI_ARN,
        email: BUSINESS_EMAIL,
        phone: BUSINESS_PHONE,
        address: BUSINESS_ADDRESS.full,
      },
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
