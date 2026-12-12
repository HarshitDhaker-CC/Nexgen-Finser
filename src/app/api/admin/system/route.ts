import { requireSuperAdmin, getAdminSessionContext } from '@/lib/adminAuth';
import { hasSupabaseConfiguration, supabaseStorage } from '@/lib/supabaseStorage';
import { isSupabaseAuthConfigured } from '@/lib/supabaseAuth';
import pkg from '../../../../../package.json';

export const runtime = 'nodejs';

/**
 * GET /api/admin/system — Developer-only (super_admin) system & infrastructure diagnostics.
 * Never exposes actual secrets, keys, or tokens.
 */
export async function GET() {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const ctx = await getAdminSessionContext();
  const supabaseConfigured = hasSupabaseConfiguration();
  const databaseConnected = supabaseConfigured
    ? await supabaseStorage.checkConnection()
    : false;
  const emailConfigured = Boolean(
    process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL
  );

  return Response.json(
    {
      appVersion: pkg.version,
      environment: process.env.NODE_ENV || 'development',
      authMode: ctx.authMode,
      supabaseAuthConfigured: isSupabaseAuthConfigured(),
      databaseConfigured: supabaseConfigured,
      databaseConnected,
      storageMode: supabaseConfigured
        ? 'Supabase PostgreSQL (Single Source of Truth)'
        : 'Development Fallback (Unconfigured for Production)',
      emailStatus: emailConfigured ? 'Configured' : 'Deferred / Not Configured',
      rlsStatus: 'Enabled on public.leads, public.newsletter_subscribers, and public.activity_logs',
      migrationsTracked: [
        '202612080001_create_submission_tables.sql',
        '202612120001_grant_newsletter_delete.sql',
        '202612120002_create_activity_logs.sql',
      ],
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
