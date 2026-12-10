import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import api from '../lib/backend';
import { CategoryChip, Spinner } from '../ui';
import { formatDateTime } from '../hooks';

function Stat({ label, value, sub, accent }) {
  return (
    <div className="card">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-3xl font-extrabold" style={accent ? { color: accent } : undefined}>
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const [guests, setGuests] = useState(null);
  const [cats, setCats] = useState([]);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    const load = () => {
      api.listGuests().then(setGuests);
      api.listCategories().then(setCats);
      api.listRecentCheckins(8).then(setRecent);
    };
    load();
    const off = api.subscribeCheckins(load);
    return off;
  }, []);

  const s = useMemo(() => {
    const g = guests || [];
    const sum = (arr, f) => arr.reduce((a, x) => a + (Number(f(x)) || 0), 0);
    const yes = g.filter((x) => x.rsvp_status === 'yes');
    const checked = g.filter((x) => x.checked_in_at);
    return {
      total: g.length,
      invitedPax: sum(g, (x) => x.max_pax),
      yes: yes.length,
      yesPax: sum(yes, (x) => x.rsvp_pax),
      no: g.filter((x) => x.rsvp_status === 'no').length,
      pending: g.filter((x) => x.rsvp_status === 'pending').length,
      opened: g.filter((x) => x.opened_at).length,
      checked: checked.length,
      checkedPax: sum(checked, (x) => x.checked_in_pax),
      waSent: g.filter((x) => x.wa_status === 'sent').length,
      byCat: cats.map((c) => {
        const list = g.filter((x) => x.category_id === c.id);
        return { c, total: list.length, yes: list.filter((x) => x.rsvp_status === 'yes').length, checked: list.filter((x) => x.checked_in_at).length };
      }),
    };
  }, [guests, cats]);

  if (!guests) return <Spinner />;
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted">Ringkasan undangan, RSVP dan kehadiran (update otomatis saat ada check-in).</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/scan" className="btn-primary">
            📷 Scan Check-in
          </Link>
          <a href="/tv" target="_blank" className="btn-ghost">
            📺 Layar TV
          </a>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total undangan" value={s.total} sub={`${s.invitedPax} kuota orang · ${s.opened} sudah dibuka`} />
        <Stat label="Hadir (RSVP)" value={s.yes} sub={`${s.yesPax} orang · ${s.no} tidak · ${s.pending} belum jawab`} accent="#6bc76b" />
        <Stat label="Sudah check-in" value={s.checked} sub={`${s.checkedPax} orang · ${pct(s.checked, s.total)}% undangan`} accent="#E50914" />
        <Stat label="WA terkirim" value={s.waSent} sub={`${s.total - s.waSent} belum`} accent="#48cae4" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-3 font-bold">Per kategori</h2>
          <div className="space-y-3">
            {s.byCat.map(({ c, total, yes, checked }) => (
              <div key={c.id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <CategoryChip category={c} />
                  <span className="text-xs text-muted">
                    {checked}/{total} hadir · {yes} RSVP
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct(checked, total)}%`, backgroundColor: c.color }} />
                </div>
              </div>
            ))}
            {!s.byCat.length && <p className="text-sm text-muted">Belum ada kategori.</p>}
          </div>
        </div>
        <div className="card">
          <h2 className="mb-3 font-bold">Check-in terbaru</h2>
          <ul className="divide-y divide-white/5">
            {recent.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                <span className="truncate">{r.guest.name}</span>
                <span className="flex shrink-0 items-center gap-2">
                  <CategoryChip category={r.guest.category} />
                  <span className="text-xs text-muted">{formatDateTime(r.created_at)}</span>
                </span>
              </li>
            ))}
            {!recent.length && <li className="py-2 text-sm text-muted">Belum ada tamu yang check-in.</li>}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['/admin/guests', '👥', 'Kelola tamu', 'Tambah, impor CSV, QR, link'],
          ['/admin/blast', '💬', 'WA Blast', 'Kirim undangan aman'],
          ['/admin/categories', '🏷️', 'Kategori', 'VIP, keluarga, tampilan TV'],
          ['/admin/content', '✏️', 'Konten undangan', 'Mempelai, acara, galeri'],
          ['/admin/rsvp', '💌', 'RSVP & Ucapan', 'Moderasi ucapan'],
        ].map(([to, icon, t, d]) => (
          <Link key={to} to={to} className="card transition hover:border-white/30">
            <div className="text-2xl">{icon}</div>
            <p className="mt-2 font-semibold">{t}</p>
            <p className="text-xs text-muted">{d}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
