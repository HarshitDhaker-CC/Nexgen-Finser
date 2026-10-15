import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'crypto';

export const runtime = 'nodejs';

// Attempt limit: 10 per 15 minutes per IP
const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000; // 15 min

function getAdminPassword(): string {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) {
    throw new Error('ADMIN_PASSWORD environment variable is not configured');
  }
  return pw;
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = attempts.get(ip);
  if (!record || now > record.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (record.count >= MAX_ATTEMPTS) return false;
  record.count++;
  return true;
}

/**
 * Sign a session token with HMAC-SHA256 using the admin password as key.
 * Format: base64(timestamp):base64(hmac)
 */
function signToken(timestamp: number): string {
  const pw = getAdminPassword();
  const payload = String(timestamp);
  const mac = createHmac('sha256', pw).update(payload).digest('base64url');
  return `${Buffer.from(payload).toString('base64url')}.${mac}`;
}

export function verifyToken(token: string): boolean {
  try {
    const pw = process.env.ADMIN_PASSWORD;
    if (!pw) return false;
    const [payloadB64, mac] = token.split('.');
    if (!payloadB64 || !mac) return false;
    const payload = Buffer.from(payloadB64, 'base64url').toString();
    const timestamp = parseInt(payload, 10);
    if (isNaN(timestamp)) return false;
    // Token expires after 8 hours
    if (Date.now() - timestamp > 8 * 60 * 60 * 1000) return false;
    const expected = createHmac('sha256', pw).update(payload).digest('base64url');
    // Timing-safe comparison
    const macBuf = Buffer.from(mac);
    const expectedBuf = Buffer.from(expected);
    if (macBuf.length !== expectedBuf.length) return false;
    return timingSafeEqual(macBuf, expectedBuf);
  } catch {
    return false;
  }
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get('nexgen_admin_session')?.value;
  if (!token || !verifyToken(token)) {
    return Response.json({ authenticated: false }, { status: 401 });
  }
  return Response.json({ authenticated: true });
}

export async function POST(req: NextRequest) {
  // Rate limit by IP
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!checkRateLimit(ip)) {
    return Response.json(
      { success: false, error: 'Too many attempts. Try again later.' },
      { status: 429 }
    );
  }

  let password: unknown;
  try {
    const body = await req.json() as { password?: unknown };
    password = body.password;
  } catch {
    return Response.json({ success: false, error: 'Invalid request body' }, { status: 400 });
  }

  if (typeof password !== 'string' || !password) {
    return Response.json({ success: false, error: 'Password required' }, { status: 400 });
  }

  let correct: string;
  try {
    correct = getAdminPassword();
  } catch {
    // ADMIN_PASSWORD not configured — fail safely
    console.error('[Admin] ADMIN_PASSWORD env var is not set');
    return Response.json(
      { success: false, error: 'Admin access is not configured on this server.' },
      { status: 503 }
    );
  }

  // Timing-safe password comparison
  const correctBuf = Buffer.from(correct, 'utf8');
  const inputBuf = Buffer.from(password, 'utf8');
  const isCorrect =
    correctBuf.length === inputBuf.length &&
    timingSafeEqual(correctBuf, inputBuf);

  if (!isCorrect) {
    return Response.json({ success: false, error: 'Incorrect password' }, { status: 401 });
  }

  // Issue signed session token as HttpOnly cookie
  const token = signToken(Date.now());
  const cookieStore = await cookies();
  cookieStore.set('nexgen_admin_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 8 * 60 * 60, // 8 hours
  });

  return Response.json({ success: true });
}
