'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminButton({ admin }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (!res.ok) {
      setError('That password is not correct.');
      return;
    }
    setPassword('');
    setOpen(false);
    router.refresh();
  }

  async function logout() {
    await fetch('/api/auth', { method: 'DELETE' });
    router.refresh();
  }

  if (admin) {
    return (
      <div className="row">
        <span className="badge">Admin</span>
        <button className="btn" onClick={logout}>Log out</button>
      </div>
    );
  }

  return (
    <>
      <button className="btn" onClick={() => setOpen(true)} aria-haspopup="dialog">
        Admin
      </button>

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <form
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-title"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
            onSubmit={login}
          >
            <h2 id="admin-title">Admin sign in</h2>
            <label htmlFor="admin-pw" className="muted" style={{ display: 'block', margin: '12px 0 6px' }}>
              Password
            </label>
            <input
              id="admin-pw"
              className="input"
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error && <p className="error" role="alert">{error}</p>}
            <div className="row" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
              <button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn btn-primary" disabled={busy || !password}>
                {busy ? 'Checking…' : 'Sign in'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
