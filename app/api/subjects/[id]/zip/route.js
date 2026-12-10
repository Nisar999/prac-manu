import JSZip from 'jszip';
import { sql } from '@/lib/db';

// Public: downloads the whole subject as one zip, folders by practical and part.
export async function GET(_req, { params }) {
  const { id } = await params;

  const [subject] = await sql`select name from subjects where id = ${id}`;
  if (!subject) return new Response('Not found', { status: 404 });

  const rows = await sql`
    select pr.number, p.label, f.name, f.url
    from files f
    join parts p on p.id = f.part_id
    join practicals pr on pr.id = p.practical_id
    where pr.subject_id = ${id}
    order by pr.number, p.id, f.id`;

  const zip = new JSZip();
  for (const r of rows) {
    const res = await fetch(r.url, { cache: 'no-store' });
    if (!res.ok) continue;
    zip.file(`Practical ${r.number}/Part ${r.label}/${r.name}`, await res.arrayBuffer());
  }

  const bytes = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  const safe = subject.name.replace(/[^a-z0-9 _-]+/gi, '').trim() || 'subject';

  return new Response(bytes, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${safe}.zip"`,
    },
  });
}
