import { useEffect, useMemo, useState } from 'react';
import api from '../lib/backend';
import { CategoryChip, Spinner, useToast } from '../ui';
import { formatDateTime } from '../hooks';
import { RSVP_LABEL } from './Guests';

export default function RsvpWishes() {
  const toast = useToast();
  const [tab, setTab] = useState('rsvp');
  const [guests, setGuests] = useState(null);
  const [cats, setCats] = useState([]);
  const [wishes, setWishes] = useState([]);

  const load = () => {
    api.listGuests().then(setGuests);
    api.listCategories().then(setCats);
    api.listAllWishes().then(setWishes);
  };
  useEffect(load, []);

  const catById = useMemo(() => Object.fromEntries(cats.map((c) => [c.id, c])), [cats]);
  const answered = useMemo(
    () => (guests || []).filter((g) => g.rsvp_status !== 'pending').sort((a, b) => String(b.rsvp_at).localeCompare(String(a.rsvp_at))),
    [guests]
  );
  if (!guests) return <Spinner />;
  const yes = answered.filter((g) => g.rsvp_status === 'yes');

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">RSVP & Ucapan</h1>
      <div className="flex gap-2">
        {[
          ['rsvp', `RSVP (${answered.length})`],
          ['wish', `Ucapan (${wishes.length})`],
        ].map(([k, l]) => (
          <button key={k} className={tab === k ? 'btn-primary' : 'btn-ghost'} onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'rsvp' && (
        <>
          <p className="text-sm text-muted">
            {yes.length} undangan hadir ({yes.reduce((a, g) => a + (g.rsvp_pax || 0), 0)} orang) · {answered.length - yes.length} tidak hadir ·{' '}
            {guests.length - answered.length} belum menjawab
          </p>
          <ul className="divide-y divide-white/5 rounded-xl border border-white/10">
            {answered.map((g) => (
              <li key={g.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold">{g.name}</p>
                  {g.rsvp_message && <p className="text-xs text-muted">“{g.rsvp_message}”</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryChip category={catById[g.category_id]} />
                  <span className={`chip ${RSVP_LABEL[g.rsvp_status][1]}`}>
                    {RSVP_LABEL[g.rsvp_status][0]}
                    {g.rsvp_status === 'yes' ? ` · ${g.rsvp_pax} org` : ''}
                  </span>
                  <span className="text-xs text-muted">{formatDateTime(g.rsvp_at)}</span>
                </div>
              </li>
            ))}
            {!answered.length && <li className="p-6 text-center text-sm text-muted">Belum ada RSVP.</li>}
          </ul>
        </>
      )}

      {tab === 'wish' && (
        <ul className="divide-y divide-white/5 rounded-xl border border-white/10">
          {wishes.map((w) => (
            <li key={w.id} className={`flex items-start justify-between gap-3 p-3 text-sm ${w.hidden ? 'opacity-50' : ''}`}>
              <div>
                <p className="font-semibold">
                  {w.name} <span className="text-xs font-normal text-muted">{formatDateTime(w.created_at)}</span>
                </p>
                <p className="text-white/80">{w.message}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  className="btn-ghost btn-sm"
                  onClick={async () => {
                    await api.setWishHidden(w.id, !w.hidden);
                    toast(w.hidden ? 'Ucapan ditampilkan' : 'Ucapan disembunyikan');
                    load();
                  }}
                >
                  {w.hidden ? 'Tampilkan' : 'Sembunyikan'}
                </button>
                <button
                  className="btn-danger btn-sm"
                  onClick={async () => {
                    if (!window.confirm('Hapus ucapan ini?')) return;
                    await api.deleteWish(w.id);
                    load();
                  }}
                >
                  Hapus
                </button>
              </div>
            </li>
          ))}
          {!wishes.length && <li className="p-6 text-center text-sm text-muted">Belum ada ucapan.</li>}
        </ul>
      )}
    </div>
  );
}
