import { Navigate, useLocation } from 'react-router';
import api from '../lib/backend';
import { useSession } from '../hooks';
import { FullLoader } from '../ui';

export default function RequireStaff({ children }) {
  const { loading, session, staff } = useSession();
  const loc = useLocation();
  if (loading) return <FullLoader />;
  if (!session) return <Navigate to={`/admin/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  if (!staff)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-lg font-bold">Akun {session.user?.email} belum terdaftar sebagai staff.</p>
        <p className="max-w-md text-sm text-muted">
          Tambahkan email ini di Supabase SQL Editor: <code className="rounded bg-white/10 px-1">insert into public.staff (email) values (&apos;{session.user?.email}&apos;);</code>
        </p>
        <button className="btn-ghost" onClick={() => api.signOut()}>
          Keluar
        </button>
      </div>
    );
  return children;
}
