/**
 * Shared admin authentication helper.
 * Validates the HttpOnly session cookie set by /api/admin/verify.
 */
import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'crypto';

export function verifyAdminToken(token: string): boolean {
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
    const macBuf = Buffer.from(mac);
    const expectedBuf = Buffer.from(expected);
    if (macBuf.length !== expectedBuf.length) return false;
    return timingSafeEqual(macBuf, expectedBuf);
  } catch {
    return false;
  }
}

export async function requireAdminAuth(): Promise<Response | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('nexgen_admin_session')?.value;
  if (!token || !verifyAdminToken(token)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null; // auth OK
}
