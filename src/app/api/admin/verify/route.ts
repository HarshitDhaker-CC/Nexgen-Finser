export const runtime = 'nodejs';

export async function POST(req: Request) {
  const { password } = await req.json();
  const correct = process.env.ADMIN_PASSWORD || 'nexgen2025';
  if (password === correct) {
    return Response.json({ success: true });
  }
  return Response.json({ success: false }, { status: 401 });
}
