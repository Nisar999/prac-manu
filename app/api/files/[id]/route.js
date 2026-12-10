import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { isAdmin } from '@/lib/auth';
import { removeBlobs } from '@/lib/blob';

export async function DELETE(_req, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Not authorised' }, { status: 401 });
  const { id } = await params;

  const rows = await sql`select url, download_url from files where id = ${id}`;
  await removeBlobs(rows);
  await sql`delete from files where id = ${id}`;

  return NextResponse.json({ ok: true });
}
