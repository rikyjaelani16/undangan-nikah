import { useState } from 'react';
import adminClient from './adminClient';
import RequireAdmin from './RequireAdmin';
import ContentPanel from './panels/ContentPanel';
import GuestsPanel from './panels/GuestsPanel';
import WishesPanel from './panels/WishesPanel';
import CategoriesPanel from './panels/CategoriesPanel';
import ScanPanel from './panels/ScanPanel';
import BoothPanel from './panels/BoothPanel';

const TABS = [
  { id: 'tamu', label: 'Tamu', Panel: GuestsPanel },
  { id: 'kategori', label: 'Kategori', Panel: CategoriesPanel },
  { id: 'scan', label: 'Scan QR', Panel: ScanPanel },
  { id: 'booth', label: 'Foto Booth', Panel: BoothPanel },
  { id: 'ucapan', label: 'Ucapan & RSVP', Panel: WishesPanel },
  { id: 'isi', label: 'Isi Undangan', Panel: ContentPanel },
];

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
            <a href="/tv" target="_blank" rel="noreferrer" className="btn-outline">
              Layar TV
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
  // Login + pemeriksaan admin ada di RequireAdmin, juga dipakai layar TV (/tv).
  return (
    <RequireAdmin title="Admin Undangan" description="Kelola tamu, ucapan, dan isi undangan.">
      {(session) => <Dashboard email={session.user.email} />}
    </RequireAdmin>
  );
}
