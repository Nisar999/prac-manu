'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { upload } from '@vercel/blob/client';

async function api(url, options) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

// Deletes a subject, part or file after a confirmation step
export function DeleteButton({ endpoint, label, confirmText, redirectTo }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function remove() {
    if (!window.confirm(confirmText)) return;
    setBusy(true);
    setError('');
    try {
      await api(endpoint, { method: 'DELETE' });
      if (redirectTo) router.push(redirectTo);
      else router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <span className="row">
      <button className="btn btn-danger" onClick={remove} disabled={busy}>
        {busy ? 'Deleting…' : label}
      </button>
      {error && <span className="error" role="alert">{error}</span>}
    </span>
  );
}

export function AddPartForm({ practicalId }) {
  const router = useRouter();
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/api/parts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ practicalId, label }),
      });
      setLabel('');
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="row part" aria-label={`Add a part to practical ${practicalId}`}>
      <label htmlFor={`new-part-${practicalId}`} className="muted">New part</label>
      <input
        id={`new-part-${practicalId}`}
        className="input"
        style={{ width: 140 }}
        maxLength={20}
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="e.g. 1C"
        required
      />
      <button className="btn" disabled={busy || !label.trim()}>Add part</button>
      {error && <span className="error" role="alert">{error}</span>}
    </form>
  );
}

// Uploads go straight from the browser to Vercel Blob, then the row is saved
export function UploadFiles({ partId }) {
  const router = useRouter();
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');

  async function handle(files) {
    setError('');
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setProgress(`Uploading ${i + 1} of ${files.length}: ${file.name}`);
      try {
        const blob = await upload(`practicals/${partId}/${file.name}`, file, {
          access: 'public',
          handleUploadUrl: '/api/blob',
        });
        await api('/api/files', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            partId,
            url: blob.url,
            downloadUrl: blob.downloadUrl,
            name: file.name,
            size: file.size,
            contentType: file.type || blob.contentType || '',
          }),
        });
      } catch (err) {
        setError(`${file.name}: ${err.message}`);
        break;
      }
    }
    setProgress('');
    router.refresh();
  }

  return (
    <div className="stack" style={{ marginTop: 12 }}>
      <div
        className="dropzone"
        data-over={over}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          handle(Array.from(e.dataTransfer.files));
        }}
      >
        <button type="button" className="btn" onClick={() => inputRef.current?.click()} disabled={!!progress}>
          Add files
        </button>
        <span>or drop files here</span>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          onChange={(e) => {
            handle(Array.from(e.target.files));
            e.target.value = '';
          }}
        />
      </div>
      {progress && <p className="muted" role="status">{progress}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
