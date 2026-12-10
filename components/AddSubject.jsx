'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AddSubject() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await fetch('/api/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || 'Could not create the subject.');
      return;
    }
    setName('');
    router.refresh();
  }

  return (
    <form className="card stack" onSubmit={submit} aria-label="Add a subject">
      <label htmlFor="subject-name"><strong>New subject</strong></label>
      <div className="row">
        <input
          id="subject-name"
          className="input"
          style={{ flex: '1 1 240px' }}
          value={name}
          maxLength={120}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Operating Systems"
          required
        />
        <button className="btn btn-primary" disabled={busy || !name.trim()}>
          {busy ? 'Adding…' : 'Add subject'}
        </button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
