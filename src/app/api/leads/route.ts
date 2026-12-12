import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdminAuth } from '@/lib/adminAuth';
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

export async function GET() {
  const authError = await requireAdminAuth();
  if (authError) return authError;

  try {
    const leads = await getLeads();
    return Response.json({ leads }, { headers: { 'Cache-Control': 'no-store' } });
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

  return Response.json({ success: true });
}

// ─── DELETE — remove a lead (admin only) ─────────────────────────────────────

export async function DELETE(request: NextRequest) {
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

  return Response.json({ success: true });
}
