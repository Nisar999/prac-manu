import { NextResponse } from 'next/server';
import { COOKIE_NAME, adminToken, passwordMatches } from '@/lib/auth';

export async function POST(req) {
  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: 'Admin is not configured.' }, { status: 500 });
  }
  const { password } = await req.json().catch(() => ({}));
  if (!passwordMatches(password)) {
    return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, adminToken(), {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE_NAME);
  return res;
}
