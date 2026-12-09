'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInDemo, homeFor } from '@/lib/demo/services';
import { rememberEmail, rememberedEmail, writeSession } from '@/lib/demo/session';

export default function SignInForm({ scope = 'public' }: { scope?: 'public' | 'staff' }) {
  const router = useRouter();
  const [email, setEmail] = useState(scope === 'public' ? rememberedEmail() : '');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(scope === 'public' && Boolean(rememberedEmail()));
  const [forgot, setForgot] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const staff = scope === 'staff';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    await new Promise((r) => setTimeout(r, 250));
    const result = signInDemo(email, password, scope);
    setBusy(false);
    if (!result.ok) { setError(result.error); return; }
    writeSession(result.session);
    if (!staff) rememberEmail(remember ? result.session.email : null);
    router.push(homeFor(result.session.role));
  }

  return (
    <form className="card stack auth-panel" onSubmit={submit}>
      <p className="eyebrow">{staff ? 'Staff access' : 'Account'}</p>
      <h1>{staff ? 'Staff sign in' : 'Sign in'}</h1>
      <p className="small">
        {staff
          ? 'This entrance is for InΦnity staff. Public registration does not create staff accounts.'
          : 'Sign in with your Individual, Organisation or Expert account.'}
      </p>
      <label className="field">
        <span>Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
      </label>
      <label className="field">
        <span>Password</span>
        <span className="password-row">
          <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShow((v) => !v)}>{show ? 'Hide' : 'Show'}</button>
        </span>
      </label>
      {staff ? null : (
        <label className="check">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Remember my email on this browser. The password is not saved.
        </label>
      )}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <button className="btn btn--primary" type="submit" disabled={busy}>{busy ? 'Checking…' : 'Sign in'}</button>
      <button type="button" className="btn btn--ghost" aria-expanded={forgot} onClick={() => setForgot((open) => !open)}>Forgot password</button>
      {forgot ? <p className="small">Password reset email is not available in this preview. Nothing is sent, and recovery is not connected yet.</p> : null}
      {staff ? null : <p className="small">New to InΦnity? <a className="link" href="/join">Create an account</a></p>}
    </form>
  );
}
