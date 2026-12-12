import { NextRequest } from 'next/server';
import { z } from 'zod';
import {
  getAdminSessionContext,
  requireAdmin,
  requireSuperAdmin,
  verifySameOrigin,
} from '@/lib/adminAuth';
import { getActivityLogs, recordActivity } from '@/lib/activityLog';

export const runtime = 'nodejs';

/**
 * GET /api/admin/activity — Developer (super_admin) only.
 */
export async function GET(request: NextRequest) {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  try {
    const { searchParams } = new URL(request.url);
    const eventType = searchParams.get('eventType') || 'all';
    const actorRole = searchParams.get('actorRole') || 'all';
    const page = parseInt(searchParams.get('page') || '1', 10) || 1;
    const limit = parseInt(searchParams.get('limit') || '25', 10) || 25;

    const result = await getActivityLogs({ eventType, actorRole, page, limit });
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json(
      { error: 'Unable to load activity logs.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

/**
 * POST /api/admin/activity — Records CSV export events from either admin role.
 */
export async function POST(request: NextRequest) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const authError = await requireAdmin();
  if (authError) return authError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = z
    .object({
      eventType: z.literal('csv_exported'),
      targetType: z.enum(['lead', 'newsletter']),
      count: z.number().int().min(0).max(100000).optional(),
    })
    .safeParse(body);

  if (!parsed.success) {
    return Response.json({ success: false, error: 'Invalid log payload' }, { status: 400 });
  }

  const ctx = await getAdminSessionContext();
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';

  await recordActivity({
    eventType: parsed.data.eventType,
    actorId: ctx.actorId,
    actorRole: ctx.role ?? 'unknown',
    targetType: parsed.data.targetType,
    ipAddress: ip,
    metadata: { count: parsed.data.count ?? 0 },
  });

  return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
}
