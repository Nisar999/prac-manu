import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { isAdmin } from '@/lib/auth';

export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Not authorised' }, { status: 401 });

  const { practicalId, label } = await req.json().catch(() => ({}));
  const clean = String(label || '').trim().toUpperCase().slice(0, 20);
  if (!clean) return NextResponse.json({ error: 'Part label is required.' }, { status: 400 });

  const [part] = await sql`
    insert into parts (practical_id, label) values (${Number(practicalId)}, ${clean}) returning id`;
  return NextResponse.json({ id: part.id });
}
