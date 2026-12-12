import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getAdminSessionContext, requireAdminAuth, verifySameOrigin } from '@/lib/adminAuth';
import { recordActivity } from '@/lib/activityLog';
import { sendLeadEmails } from '@/lib/leadEmail';
import {
  getLeads,
  addLead,
  updateLeadStatus,
  deleteLead,
  type LeadStatus,
} from '@/lib/serverStorage';

export const runtime = 'nodejs';

// ─── Validation schema ────────────────────────────────────────────────────────

const leadSchema = z.object({
  type: z.enum(['callback', 'portfolio_review', 'health_check']).default('callback'),
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name too long'),
  phone: z
    .string()
    .trim()
    .min(10, 'Phone must be at least 10 digits')
    .max(15, 'Phone too long')
    .regex(/^[+\d\s\-()]{10,15}$/, 'Invalid phone number format')
    .refine((phone) => phone.replace(/\D/g, '').length >= 10, 'Phone must contain at least 10 digits'),
  email: z.string().trim().pipe(z.email('Invalid email').max(254).or(z.literal(''))).optional(),
  message: z.string().max(1000, 'Message too long').trim().optional(),
});

// ─── Rate limiting (per IP, 5 req/min) ───────────────────────────────────────

const postRateMap = new Map<string, { count: number; resetAt: number }>();
const POST_LIMIT = 5;
const POST_WINDOW_MS = 60_000;

function checkPostRateLimit(ip: string): boolean {
  const now = Date.now();
  const rec = postRateMap.get(ip);
  if (!rec || now > rec.resetAt) {
    postRateMap.set(ip, { count: 1, resetAt: now + POST_WINDOW_MS });
    return true;
  }
  if (rec.count >= POST_LIMIT) return false;
  rec.count++;
  return true;
}

// ─── POST — submit a new lead (public) ───────────────────────────────────────

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';

  if (!checkPostRateLimit(ip)) {
    return Response.json(
      { success: false, error: 'Too many submissions. Please wait a moment.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, error: 'Invalid request body' }, { status: 400 });
  }

  const result = leadSchema.safeParse(body);
  if (!result.success) {
    const firstError = result.error.issues[0]?.message ?? 'Validation error';
    return Response.json({ success: false, error: firstError }, { status: 400 });
  }

  const { type, name, phone, email, message } = result.data;

  const saveResult = await addLead({
    type,
    name,
    phone,
    email: email || undefined,
    message: message || undefined,
  });

  if (!saveResult.success || !saveResult.lead) {
    return Response.json(
      { success: false, error: saveResult.error || 'Failed to save lead' },
      { status: saveResult.isConfigError ? 503 : 500 }
    );
  }

  await sendLeadEmails(saveResult.lead);
  return Response.json({ success: true, id: saveResult.lead.id });
}

// ─── GET — retrieve leads (admin only, requires session cookie) ───────────────

export async function GET(request: NextRequest) {
  const authError = await requireAdminAuth();
  if (authError) return authError;

  try {
    const allLeads = await getLeads();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim().toLowerCase() ?? '';
    const status = searchParams.get('status')?.trim() ?? '';
    const type = searchParams.get('type')?.trim() ?? '';
    const from = searchParams.get('from')?.trim() ?? '';
    const to = searchParams.get('to')?.trim() ?? '';
    const sort = searchParams.get('sort')?.trim() ?? 'createdAt';
    const order = searchParams.get('order')?.trim() === 'asc' ? 'asc' : 'desc';
    const pageParam = searchParams.get('page');
    const limitParam = searchParams.get('limit');

    let filtered = allLeads;

    if (search) {
      filtered = filtered.filter(
        (l) =>
          l.name.toLowerCase().includes(search) ||
          l.phone.toLowerCase().includes(search) ||
          (l.email?.toLowerCase().includes(search) ?? false)
      );
    }
    if (status && status !== 'all') {
      filtered = filtered.filter((l) => l.status === status);
    }
    if (type && type !== 'all') {
      filtered = filtered.filter((l) => l.type === type);
    }
    if (from) {
      const fromTime = new Date(from).getTime();
      if (!isNaN(fromTime)) {
        filtered = filtered.filter((l) => new Date(l.createdAt).getTime() >= fromTime);
      }
    }
    if (to) {
      const toDate = new Date(to);
      if (!isNaN(toDate.getTime())) {
        toDate.setHours(23, 59, 59, 999);
        filtered = filtered.filter((l) => new Date(l.createdAt).getTime() <= toDate.getTime());
      }
    }

    filtered = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sort === 'name') cmp = a.name.localeCompare(b.name);
      else if (sort === 'status') cmp = a.status.localeCompare(b.status);
      else if (sort === 'type') cmp = a.type.localeCompare(b.type);
      else cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return order === 'asc' ? cmp : -cmp;
    });

    if (pageParam || limitParam) {
      const page = Math.max(1, parseInt(pageParam || '1', 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(limitParam || '20', 10) || 20));
      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const safePage = Math.min(page, totalPages);
      const start = (safePage - 1) * limit;
      return Response.json(
        {
          leads: filtered.slice(start, start + limit),
          total,
          page: safePage,
          limit,
          totalPages,
        },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return Response.json(
      { leads: filtered, total: filtered.length },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    console.error('[Storage] Could not retrieve leads.');
    return Response.json({ error: 'Lead storage is temporarily unavailable.' }, { status: 503 });
  }
}

// ─── PATCH — update lead status (admin only) ─────────────────────────────────

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['new', 'contacted', 'qualified', 'converted']),
});

export async function PATCH(request: NextRequest) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const authError = await requireAdminAuth();
  if (authError) return authError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, error: 'Invalid request body' }, { status: 400 });
  }

  const result = patchSchema.safeParse(body);
  if (!result.success) {
    return Response.json({ success: false, error: 'id and status are required' }, { status: 400 });
  }

  const { id, status } = result.data;
  const updateResult = await updateLeadStatus(id, status as LeadStatus);
  if (!updateResult.success) {
    const statusVal = updateResult.error === 'Lead not found' ? 404 : 500;
    return Response.json({ success: false, error: updateResult.error }, { status: statusVal });
  }

  const ctx = await getAdminSessionContext();
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  await recordActivity({
    eventType: 'lead_status_updated',
    actorId: ctx.actorId,
    actorRole: ctx.role ?? 'unknown',
    targetType: 'lead',
    targetId: id,
    ipAddress: ip,
    metadata: { status },
  });

  return Response.json({ success: true });
}

// ─── DELETE — remove a lead (admin only) ─────────────────────────────────────

export async function DELETE(request: NextRequest) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const authError = await requireAdminAuth();
  if (authError) return authError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, error: 'Invalid request body' }, { status: 400 });
  }

  const result = z.object({ id: z.string().min(1) }).safeParse(body);
  if (!result.success) {
    return Response.json({ success: false, error: 'id is required' }, { status: 400 });
  }

  const deleteResult = await deleteLead(result.data.id);
  if (!deleteResult.success) {
    return Response.json({ success: false, error: deleteResult.error || 'Failed to delete lead' }, { status: 500 });
  }

  const ctx = await getAdminSessionContext();
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  await recordActivity({
    eventType: 'lead_deleted',
    actorId: ctx.actorId,
    actorRole: ctx.role ?? 'unknown',
    targetType: 'lead',
    targetId: result.data.id,
    ipAddress: ip,
  });

  return Response.json({ success: true });
}
