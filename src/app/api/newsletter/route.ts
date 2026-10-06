import fs from 'fs';
import path from 'path';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const { email, name } = await req.json();
  if (!email || !email.includes('@')) {
    return Response.json({ success: false, error: 'Valid email required' }, { status: 400 });
  }
  try {
    const file = path.join(process.cwd(), 'data', 'newsletter.json');
    const dir = path.dirname(file);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const existing: { email: string; name: string; subscribedAt: string }[] = fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, 'utf-8'))
      : [];
    if (!existing.find((e) => e.email === email)) {
      existing.push({ email, name: name || '', subscribedAt: new Date().toISOString() });
      fs.writeFileSync(file, JSON.stringify(existing, null, 2));
    }
    return Response.json({ success: true });
  } catch {
    return Response.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
