import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { isAdmin } from '@/lib/auth';

// Called after the browser finishes uploading a file to Vercel Blob
export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Not authorised' }, { status: 401 });

  const { partId, url, downloadUrl, name, size, contentType } = await req.json().catch(() => ({}));
  if (!partId || !url || !name) {
    return NextResponse.json({ error: 'Missing file details.' }, { status: 400 });
  }

  const [file] = await sql`
    insert into files (part_id, name, url, download_url, size, content_type)
    values (
      ${Number(partId)},
      ${String(name).slice(0, 255)},
      ${String(url)},
      ${downloadUrl ? String(downloadUrl) : null},
      ${Math.max(0, Number(size) || 0)},
      ${String(contentType || '').slice(0, 100)}
    )
    returning id`;

  return NextResponse.json({ id: file.id });
}
