import { notFound } from 'next/navigation';
import Link from 'next/link';
import { sql } from '@/lib/db';
import { isAdmin } from '@/lib/auth';
import { AddPartForm, UploadFiles, DeleteButton } from '@/components/AdminTools';
import FileRow from '@/components/FileRow';

export const dynamic = 'force-dynamic';

export default async function SubjectPage({ params }) {
  const { id } = await params;
  const admin = await isAdmin();

  const [subject] = await sql`select id, name from subjects where id = ${id}`;
  if (!subject) notFound();

  const rows = await sql`
    select pr.id as practical_id, pr.number,
           p.id as part_id, p.label,
           f.id as file_id, f.name, f.url, f.download_url, f.size
    from practicals pr
    left join parts p on p.practical_id = pr.id
    left join files f on f.part_id = p.id
    where pr.subject_id = ${id}
    order by pr.number, p.id, f.id`;

  // Group flat rows into practicals → parts → files
  const practicals = new Map();
  for (const r of rows) {
    if (!practicals.has(r.number)) {
      practicals.set(r.number, { id: r.practical_id, number: r.number, parts: new Map() });
    }
    const pr = practicals.get(r.number);
    if (r.part_id && !pr.parts.has(r.part_id)) {
      pr.parts.set(r.part_id, { id: r.part_id, label: r.label, files: [] });
    }
    if (r.file_id) pr.parts.get(r.part_id).files.push(r);
  }

  return (
    <div className="stack">
      <p><Link href="/">← All subjects</Link></p>

      <div className="row between">
        <h1>{subject.name}</h1>
        <div className="row">
          <a className="btn" href={`/api/subjects/${subject.id}/zip`}>Download all (.zip)</a>
          {admin && (
            <DeleteButton
              endpoint={`/api/subjects/${subject.id}`}
              label="Delete subject"
              confirmText={`Delete "${subject.name}" and all its files? This cannot be undone.`}
              redirectTo="/"
            />
          )}
        </div>
      </div>

      <p className="muted">Open a practical to see its parts. Each part lists its files.</p>

      {[...practicals.values()].map((pr) => (
        <details key={pr.number} className="practical">
          <summary>
            <span>Practical {pr.number}</span>
            <span className="badge">
              {pr.parts.size} part{pr.parts.size === 1 ? '' : 's'}
            </span>
          </summary>

          <div>
            {pr.parts.size === 0 && <p className="empty part">No parts yet.</p>}

            {[...pr.parts.values()].map((part) => (
              <section key={part.id} className="part" aria-labelledby={`part-${part.id}`}>
                <div className="part-head">
                  <h3 id={`part-${part.id}`}>Part {part.label}</h3>
                  {admin && (
                    <DeleteButton
                      endpoint={`/api/parts/${part.id}`}
                      label="Delete part"
                      confirmText={`Delete part ${part.label} and all its files?`}
                    />
                  )}
                </div>

                {part.files.length === 0 ? (
                  <p className="empty">No files yet.</p>
                ) : (
                  part.files.map((f) => <FileRow key={f.file_id} file={f} admin={admin} />)
                )}

                {admin && <UploadFiles partId={part.id} />}
              </section>
            ))}

            {admin && <AddPartForm practicalId={pr.id} />}
          </div>
        </details>
      ))}
    </div>
  );
}
