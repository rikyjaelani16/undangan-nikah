import { useEffect, useState } from 'react';
import adminClient from './adminClient';
import { explainError } from './errors';
import { Card, Field, Notice } from './ui';
import ContentPanel from './panels/ContentPanel';
import GuestsPanel from './panels/GuestsPanel';
import WishesPanel from './panels/WishesPanel';

const TABS = [
  { id: 'tamu', label: 'Tamu', Panel: GuestsPanel },
  { id: 'ucapan', label: 'Ucapan & RSVP', Panel: WishesPanel },
  { id: 'isi', label: 'Isi Undangan', Panel: ContentPanel },
];

function Shell({ children }) {
  return <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-6">{children}</div>;
}

function Login() {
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
      <Card title="Masuk Admin" description="Kelola tamu, ucapan, dan isi undangan.">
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

function Dashboard({ email }) {
  const [active, setActive] = useState(TABS[0].id);
  // Panel yang sudah pernah dibuka tetap terpasang, agar isian belum disimpan tidak hilang.
  const [visited, setVisited] = useState([TABS[0].id]);

  const signOut = () => {
    // Panel isi bisa menyimpan isian yang belum disimpan.
    if (visited.includes('isi') && !window.confirm('Keluar? Perubahan yang belum disimpan akan hilang.')) return;
    adminClient.auth.signOut();
  };

  const select = (id) => {
    setActive(id);
    setVisited((list) => (list.includes(id) ? list : [...list, id]));
  };

  return (
    <div className="min-h-screen bg-sand/50">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="text-2xl font-medium leading-tight">Admin Undangan</h1>
            <p className="text-xs text-muted">{email}</p>
          </div>
          <div className="flex gap-2">
            <a href="/" target="_blank" rel="noreferrer" className="btn-outline">
              Lihat undangan
            </a>
            <button type="button" className="btn-outline" onClick={signOut}>
              Keluar
            </button>
          </div>
        </div>
        <nav aria-label="Menu admin" className="mx-auto flex max-w-4xl gap-1 overflow-x-auto px-4">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-current={active === tab.id ? 'page' : undefined}
              onClick={() => select(tab.id)}
              className={`min-h-[44px] shrink-0 border-b-2 px-4 text-sm ${
                active === tab.id ? 'border-olive text-olive' : 'border-transparent text-muted'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6">
        {TABS.filter((tab) => visited.includes(tab.id)).map(({ id, Panel }) => (
          <div key={id} hidden={active !== id}>
            <Panel />
          </div>
        ))}
      </main>
    </div>
  );
}

export default function AdminApp() {
  // undefined = sedang memeriksa sesi.
  const [session, setSession] = useState(undefined);
  const [result, setResult] = useState(null);
  const userId = session?.user?.id;
  // Hasil pemeriksaan hanya berlaku untuk akun yang diperiksa.
  const access = result?.userId === userId ? result : { status: 'checking', error: '' };

  useEffect(() => {
    document.title = 'Admin Undangan';
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    return () => robots.remove();
  }, []);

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
  if (!session) return <Login />;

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

  return <Dashboard email={session.user.email} />;
}
