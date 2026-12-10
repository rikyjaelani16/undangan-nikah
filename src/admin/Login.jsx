import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import api from '../lib/backend';
import { useSession } from '../hooks';

export default function Login() {
  const [params] = useSearchParams();
  const { session, loading } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const next = params.get('next') || '/admin';

  if (!loading && session) return <Navigate to={next} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.signIn(email, password);
    } catch (err) {
      setError(err.message === 'Invalid login credentials' ? 'Email atau password salah' : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,#3a0a0e,transparent_60%)] p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-black/70 p-8 ring-1 ring-white/10">
        <img src="/images/NIKAHFIX.webp" width={110} alt="NIKAHFIX" />
        <div>
          <h1 className="text-2xl font-bold">Masuk Admin</h1>
          <p className="text-sm text-muted">Kelola tamu, check-in, layar TV & WA blast.</p>
        </div>
        {api.isDemo && (
          <div className="rounded-md bg-yellow-900/40 p-3 text-xs text-yellow-100">
            <b>Mode demo</b> (Supabase belum diisi). Email bebas, password: <b>admin</b>. Data hanya tersimpan di browser ini.
          </div>
        )}
        {error && <div className="rounded-md bg-red-900/50 p-2 text-sm">{error}</div>}
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required={!api.isDemo} autoComplete="username" />
        </div>
        <div>
          <label className="label">Password</label>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </div>
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? 'Masuk…' : 'Masuk'}
        </button>
      </form>
    </div>
  );
}
