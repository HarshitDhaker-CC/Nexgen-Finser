import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getAdminSessionContext, requireAdminAuth, verifySameOrigin } from '@/lib/adminAuth';
import { recordActivity } from '@/lib/activityLog';
import {
  addNewsletterSubscriber,
  getNewsletterSubscribers,
  deleteNewsletterSubscriber,
} from '@/lib/serverStorage';

export const runtime = 'nodejs';

const newsletterSchema = z.object({
  email: z.string().email('Valid email required').max(254, 'Email too long').trim().toLowerCase(),
  name: z.string().max(100, 'Name too long').trim().optional(),
});

// Rate limiting (per IP, 5 req/min)
const rateMap = new Map<string, { count: number; resetAt: number }>();
const LIMIT = 5;
const WINDOW_MS = 60_000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const rec = rateMap.get(ip);
  if (!rec || now > rec.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (rec.count >= LIMIT) return false;
  rec.count++;
  return true;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!checkRateLimit(ip)) {
    return Response.json(
      { success: false, error: 'Too many requests. Please try again later.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ success: false, error: 'Invalid JSON request' }, { status: 400 });
  }

  const result = newsletterSchema.safeParse(body);
  if (!result.success) {
    const errorMsg = result.error.issues[0]?.message ?? 'Invalid input';
    return Response.json({ success: false, error: errorMsg }, { status: 400 });
  }

  const { email, name } = result.data;
  const saveResult = await addNewsletterSubscriber(email, name);

  if (!saveResult.success) {
    return Response.json(
      { success: false, error: saveResult.error || 'Unable to complete subscription' },
      { status: 503 }
    );
  }

  return Response.json({ success: true });
}

export async function GET(req: NextRequest) {
  const authError = await requireAdminAuth();
  if (authError) return authError;

  try {
    const allSubs = await getNewsletterSubscribers();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.trim().toLowerCase() ?? '';
    const sort = searchParams.get('sort')?.trim() ?? 'subscribedAt';
    const order = searchParams.get('order')?.trim() === 'asc' ? 'asc' : 'desc';
    const pageParam = searchParams.get('page');
    const limitParam = searchParams.get('limit');

    let filtered = allSubs;
    if (search) {
      filtered = filtered.filter(
        (s) =>
          s.email.toLowerCase().includes(search) ||
          (s.name?.toLowerCase().includes(search) ?? false)
      );
    }

    filtered = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sort === 'email') cmp = a.email.localeCompare(b.email);
      else if (sort === 'name') cmp = (a.name || '').localeCompare(b.name || '');
      else cmp = new Date(a.subscribedAt).getTime() - new Date(b.subscribedAt).getTime();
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
          subscribers: filtered.slice(start, start + limit),
          total,
          page: safePage,
          limit,
          totalPages,
        },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return Response.json(
      { subscribers: filtered, total: filtered.length },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    console.error('[Storage] Could not retrieve newsletter subscribers.');
    return Response.json({ error: 'Newsletter storage is temporarily unavailable.' }, { status: 503 });
  }
}

export async function DELETE(req: NextRequest) {
  const originError = verifySameOrigin(req);
  if (originError) return originError;

  const authError = await requireAdminAuth();
  if (authError) return authError;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ success: false, error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = z.object({ email: z.string().email().max(254).trim().toLowerCase() }).safeParse(body);
  if (!parsed.success) {
    return Response.json({ success: false, error: 'Valid email is required' }, { status: 400 });
  }

  const res = await deleteNewsletterSubscriber(parsed.data.email);
  if (!res.success) {
    return Response.json({ success: false, error: res.error }, { status: res.status || 500 });
  }

  const ctx = await getAdminSessionContext();
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  await recordActivity({
    eventType: 'newsletter_subscriber_deleted',
    actorId: ctx.actorId,
    actorRole: ctx.role ?? 'unknown',
    targetType: 'newsletter',
    ipAddress: ip,
  });

  return Response.json({ success: true });
}
