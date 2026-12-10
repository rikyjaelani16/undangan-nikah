import { NavLink, Outlet } from 'react-router';
import api from '../lib/backend';
import RequireStaff from './RequireStaff';
import { useSession } from '../hooks';

const NAV = [
  ['/admin', 'Dashboard', '📊', true],
  ['/admin/guests', 'Tamu', '👥'],
  ['/admin/scan', 'Check-in', '📷'],
  ['/admin/blast', 'WA Blast', '💬'],
  ['/admin/rsvp', 'RSVP & Ucapan', '💌'],
  ['/admin/categories', 'Kategori', '🏷️'],
  ['/admin/content', 'Konten', '✏️'],
];

export default function AdminLayout() {
  const { session } = useSession();
  return (
    <RequireStaff>
      <div className="min-h-screen bg-[#0b0b0b] pb-20 text-white md:flex md:pb-0">
        <aside className="hidden w-60 shrink-0 flex-col border-r border-white/10 bg-black p-4 md:flex">
          <img src="/images/NIKAHFIX.webp" width={110} alt="NIKAHFIX" className="mb-1" />
          <p className="mb-6 text-[11px] uppercase tracking-widest text-muted">Panel Admin</p>
          <nav className="space-y-1">
            {NAV.map(([to, label, icon, end]) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm ${isActive ? 'bg-brand font-semibold' : 'text-white/80 hover:bg-white/10'}`}
              >
                <span>{icon}</span>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-6 space-y-1 border-t border-white/10 pt-4 text-sm">
            <a href="/tv" target="_blank" className="block rounded-md px-3 py-2 text-white/80 hover:bg-white/10">
              📺 Buka Layar TV
            </a>
            <a href="/" target="_blank" className="block rounded-md px-3 py-2 text-white/80 hover:bg-white/10">
              🌐 Lihat Undangan
            </a>
          </div>
          <div className="mt-auto text-xs text-muted">
            {api.isDemo && <p className="mb-2 rounded bg-yellow-900/40 p-2 text-yellow-100">Mode demo — data di browser ini</p>}
            <p className="truncate">{session?.user?.email}</p>
            <button className="mt-1 underline" onClick={() => api.signOut()}>
              Keluar
            </button>
          </div>
        </aside>

        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-black/90 px-4 py-3 backdrop-blur md:hidden">
          <img src="/images/NIKAHFIX.webp" width={90} alt="NIKAHFIX" />
          <div className="flex items-center gap-3 text-xs">
            <a href="/tv" target="_blank" className="btn-ghost btn-sm">
              📺 TV
            </a>
            <button className="text-muted underline" onClick={() => api.signOut()}>
              Keluar
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 md:p-8">
          {api.isDemo && (
            <div className="mb-4 rounded-md bg-yellow-900/30 px-3 py-2 text-xs text-yellow-100 md:hidden">Mode demo — data hanya di browser ini</div>
          )}
          <Outlet />
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-white/10 bg-black/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
          {NAV.slice(0, 5).map(([to, label, icon, end]) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] ${isActive ? 'text-white' : 'text-white/50'}`}
            >
              <span className="text-lg leading-none">{icon}</span>
              {label.split(' ')[0]}
            </NavLink>
          ))}
        </nav>
      </div>
    </RequireStaff>
  );
}
