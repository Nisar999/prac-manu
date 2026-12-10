import { notFound } from 'next/navigation';
import Link from 'next/link';
import { codeToHtml } from 'shiki';
import { sql } from '@/lib/db';
import { previewKind, PREVIEW_CODE, formatBytes, extOf } from '@/lib/format';

export const dynamic = 'force-dynamic';

const MAX_PREVIEW_BYTES = 1024 * 1024;

// Notebook outputs can be arrays of strings or a single string
const join = (v) => (Array.isArray(v) ? v.join('') : String(v ?? ''));

function NotebookOutput({ out }) {
  if (out.output_type === 'stream') {
    return <pre className="code-out">{join(out.text)}</pre>;
  }
  if (out.output_type === 'error') {
    const trace = (out.traceback || []).join('\n').replace(/\x1b\[[0-9;]*m/g, '');
    return <pre className="code-out">{trace}</pre>;
  }
  const data = out.data || {};
  if (data['image/png']) {
    return (
      <img
        alt="Notebook output"
        style={{ maxWidth: '100%' }}
        src={`data:image/png;base64,${join(data['image/png']).replace(/\s/g, '')}`}
      />
    );
  }
  if (data['image/jpeg']) {
    return (
      <img
        alt="Notebook output"
        style={{ maxWidth: '100%' }}
        src={`data:image/jpeg;base64,${join(data['image/jpeg']).replace(/\s/g, '')}`}
      />
    );
  }
  // HTML outputs are skipped on purpose, so no scripts run from uploaded notebooks
  if (data['text/plain']) {
    return <pre className="code-out">{join(data['text/plain'])}</pre>;
  }
  return null;
}

function Notebook({ cells }) {
  return cells.map((cell, i) => {
    const src = join(cell.source);
    if (cell.cell_type === 'markdown') {
      return (
        <div key={i} className="nb-cell">
          <pre className="nb-md">{src}</pre>
        </div>
      );
    }
    if (cell.cell_type === 'code') {
      return (
        <div key={i} className="nb-cell">
          <div className="code">
            <pre><code>{src}</code></pre>
          </div>
          {(cell.outputs || []).map((o, j) => (
            <NotebookOutput key={j} out={o} />
          ))}
        </div>
      );
    }
    return null;
  });
}

export default async function FilePage({ params }) {
  const { id } = await params;

  const [file] = await sql`
    select f.id, f.name, f.url, f.download_url, f.size, f.content_type,
           pr.subject_id, pr.number, p.label
    from files f
    join parts p on p.id = f.part_id
    join practicals pr on pr.id = p.practical_id
    where f.id = ${id}`;
  if (!file) notFound();

  const kind = previewKind(file.name, file.content_type);
  const download = file.download_url || file.url;
  const tooBig = file.size > MAX_PREVIEW_BYTES;

  let content = null;
  let note = null;

  if ((kind === 'code' || kind === 'notebook') && tooBig) {
    note = 'This file is too large to preview here. Use Download instead.';
  } else if (kind === 'code') {
    const text = await (await fetch(file.url, { cache: 'no-store' })).text();
    const html = await codeToHtml(text, {
      lang: PREVIEW_CODE[extOf(file.name)] || 'text',
      theme: 'github-dark-dimmed',
    });
    content = <div className="code" dangerouslySetInnerHTML={{ __html: html }} />;
  } else if (kind === 'notebook') {
    const text = await (await fetch(file.url, { cache: 'no-store' })).text();
    let nb = null;
    try {
      nb = JSON.parse(text);
    } catch {
      note = 'This notebook could not be read. You can still download it.';
    }
    if (nb) content = <Notebook cells={nb.cells || []} />;
  } else if (kind === 'pdf') {
    content = <iframe className="viewer" src={file.url} title={file.name} />;
  } else if (kind === 'image') {
    content = <img className="viewer-img" src={file.url} alt={file.name} />;
  } else {
    note = 'No preview is available for this file type. Download it to open it on your device.';
  }

  return (
    <div className="stack">
      <p><Link href={`/subjects/${file.subject_id}`}>← Back to subject</Link></p>

      <div className="row between">
        <div style={{ minWidth: 0 }}>
          <h1 style={{ fontSize: '1.3rem', overflowWrap: 'anywhere' }}>{file.name}</h1>
          <p className="muted" style={{ margin: 0 }}>
            Practical {file.number} · Part {file.label} · {formatBytes(file.size)}
          </p>
        </div>
        <a className="btn btn-primary" href={download}>Download</a>
      </div>

      {note && <p className="muted">{note}</p>}
      {content}
    </div>
  );
}
