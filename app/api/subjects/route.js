import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { isAdmin } from '@/lib/auth';

export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Not authorised' }, { status: 401 });

  const { name } = await req.json().catch(() => ({}));
  const clean = String(name || '').trim().slice(0, 120);
  if (!clean) return NextResponse.json({ error: 'Subject name is required.' }, { status: 400 });

  const [subject] = await sql`insert into subjects (name) values (${clean}) returning id`;
  // Every subject gets practicals 1 to 10 up front
  await sql`
    insert into practicals (subject_id, number)
    select ${subject.id}, g from generate_series(1, 10) as g`;

  return NextResponse.json({ id: subject.id });
}
