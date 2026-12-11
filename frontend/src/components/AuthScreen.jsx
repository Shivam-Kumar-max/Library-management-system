import React, { useState } from 'react';
import { api, refreshCsrf } from '../services/api.js';
import { Brand } from './Brand.jsx';
import { Field } from './Field.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';

export function AuthScreen({ registrationAvailable, onAuth, theme, onToggleTheme }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const register = mode === 'register';

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const body = { email: String(form.get('email')).trim(), password: String(form.get('password')) };
    if (register) body.name = String(form.get('name')).trim();

    try {
      const user = await api(`/auth/${register ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify(body) });
      await refreshCsrf();
      onAuth(user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-screen">
      <ThemeToggle theme={theme} onToggle={onToggleTheme} className="auth-theme-toggle" />
      <section className="auth-card">
        <Brand dark />
        <div className="auth-tabs" role="tablist" aria-label="Account access">
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(''); }}>Sign in</button>
          <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError(''); }}>Create account</button>
        </div>
        <p className="eyebrow">LIBRARY MANAGEMENT</p>
        <h1>{register ? 'Create your account' : 'Welcome back'}</h1>
        <p className="text-secondary mb-4">{register ? 'Set up your secure library workspace.' : 'Sign in to manage your collection.'}</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <form className="vstack gap-3" onSubmit={submit}>
          {register && <Field label="Your name" name="name" maxLength={100} autoComplete="name" />}
          <Field label="Email address" name="email" type="email" maxLength={190} autoComplete="email" />
          <Field label="Password" name="password" type="password" minLength={register ? 10 : 1} autoComplete={register ? 'new-password' : 'current-password'} />
          <button className="btn btn-dark btn-lg mt-2" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
        </form>
        <p className="text-secondary small mt-4 mb-0">{register ? 'Already have an account?' : 'New to the library?'}{' '}
          <button className="link-button" type="button" onClick={() => { setMode(register ? 'login' : 'register'); setError(''); }}>{register ? 'Sign in' : 'Create account'}</button>
        </p>
      </section>
    </main>
  );
}
