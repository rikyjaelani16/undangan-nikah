import { useEffect, useState } from 'react';
import adminClient from './adminClient';
import { explainError } from './errors';
import { Card, Field, Notice } from './ui';

function Shell({ children }) {
  return <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-6">{children}</div>;
}

function Login({ description }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    const { error: failure } = await adminClient.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (failure) {
      setError(
        failure.message === 'Invalid login credentials'
          ? 'Email atau kata sandi salah.'
          : explainError(failure)
      );
    }
  };

  return (
    <Shell>
      <Card title="Masuk Admin" description={description}>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Email">
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="admin-input"
            />
          </Field>
          <Field label="Kata sandi">
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="admin-input"
            />
          </Field>
          <Notice tone="error">{error}</Notice>
          <button type="submit" disabled={busy} className="btn w-full">
            {busy ? 'Memeriksa…' : 'Masuk'}
          </button>
        </form>
      </Card>
    </Shell>
  );
}

/**
 * Gerbang login + pemeriksaan admin (is_nikah_admin), dipakai halaman admin dan layar TV.
 * children boleh berupa fungsi (session) => elemen.
 */
export default function RequireAdmin({
  title = 'Admin Undangan',
  description = 'Kelola tamu, ucapan, dan isi undangan.',
  children,
}) {
  // undefined = sedang memeriksa sesi.
  const [session, setSession] = useState(undefined);
  const [result, setResult] = useState(null);
  const userId = session?.user?.id;
  // Hasil pemeriksaan hanya berlaku untuk akun yang diperiksa.
  const access = result?.userId === userId ? result : { status: 'checking', error: '' };

  useEffect(() => {
    document.title = title;
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    return () => robots.remove();
  }, [title]);

  useEffect(() => {
    if (!adminClient) return undefined;
    // Listener ini juga mengirim sesi yang tersimpan (INITIAL_SESSION).
    const { data } = adminClient.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;
    adminClient.rpc('is_nikah_admin').then(({ data, error }) => {
      if (cancelled) return;
      setResult({
        userId,
        status: !error && data ? 'allowed' : 'denied',
        error: explainError(error),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (!adminClient) {
    return (
      <Shell>
        <Notice tone="error">
          Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di berkas
          .env, lalu jalankan ulang server.
        </Notice>
      </Shell>
    );
  }

  if (session === undefined) return <Shell><p className="text-center text-sm text-muted">Memuat…</p></Shell>;
  if (!session) return <Login description={description} />;

  if (access.status !== 'allowed') {
    return (
      <Shell>
        {access.status === 'checking' ? (
          <p className="text-center text-sm text-muted">Memeriksa akses…</p>
        ) : (
          <>
            <Notice tone="error">
              {access.error ||
                `Akun ${session.user.email} belum terdaftar sebagai admin. Tambahkan ke tabel nikah_admins (lihat README).`}
            </Notice>
            <button type="button" className="btn-outline" onClick={() => adminClient.auth.signOut()}>
              Keluar
            </button>
          </>
        )}
      </Shell>
    );
  }

  return typeof children === 'function' ? children(session) : children;
}
