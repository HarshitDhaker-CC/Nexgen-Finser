import { NextRequest } from 'next/server';
import { z } from 'zod';
import { addNewsletterSubscriber } from '@/lib/serverStorage';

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
