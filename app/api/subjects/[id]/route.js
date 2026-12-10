import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { isAdmin } from '@/lib/auth';
import { removeBlobs } from '@/lib/blob';

export async function DELETE(_req, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Not authorised' }, { status: 401 });
  const { id } = await params;

  const files = await sql`
    select f.url, f.download_url
    from files f
    join parts p on p.id = f.part_id
    join practicals pr on pr.id = p.practical_id
    where pr.subject_id = ${id}`;
  await removeBlobs(files);
  await sql`delete from subjects where id = ${id}`;

  return NextResponse.json({ ok: true });
}
