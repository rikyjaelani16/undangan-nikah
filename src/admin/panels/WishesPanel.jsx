import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WISH_TABLE } from '../../lib/supabaseClient';
import adminClient from '../adminClient';
import { explainError } from '../errors';
import { Card, Notice } from '../ui';

// PostgREST membatasi jumlah baris per permintaan, jadi diambil bertahap.
const BATCH = 1000;
const PAGE = 50;

const ATTENDANCE = {
  hadir: { label: 'Hadir', badge: 'bg-olive text-paper' },
  tidak_hadir: { label: 'Berhalangan', badge: 'bg-sand text-ink' },
};

const FILTERS = [
  { id: 'semua', label: 'Semua', match: () => true },
  { id: 'hadir', label: 'Hadir', match: (wish) => wish.attendance === 'hadir' },
  { id: 'tidak_hadir', label: 'Berhalangan', match: (wish) => wish.attendance === 'tidak_hadir' },
  { id: 'tersembunyi', label: 'Tersembunyi', match: (wish) => wish.hidden },
];

const UNCHANGED =
  'Tidak ada yang berubah. Ucapan mungkin sudah dihapus (coba muat ulang), atau akun ini tidak punya izin admin.';

const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

const formatDate = (value) => {
  const date = new Date(value);
  return value && !Number.isNaN(date.getTime()) ? dateFormat.format(date) : '';
};

async function fetchAll() {
  const rows = new Map();
  let from = 0;

  for (;;) {
    const { data, error } = await adminClient
      .from(WISH_TABLE)
      .select('id, name, message, attendance, hidden, created_at')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + BATCH - 1);
    if (error) throw error;
    // Berhenti saat kosong, bukan saat kurang dari BATCH: batas server bisa lebih kecil.
    if (data.length === 0) return [...rows.values()];
    // Map membuang duplikat bila ada ucapan baru masuk di tengah pengambilan.
    data.forEach((row) => rows.set(row.id, row));
    from += data.length;
  }
}

// Teks tamu yang diawali = + - @ bisa dijalankan Excel sebagai rumus.
const csvCell = (value) => {
  let text = String(value ?? '');
  if (/^\s*[=+\-@]|^[\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

function downloadCsv(wishes) {
  const rows = [
    ['Nama', 'Kehadiran', 'Ucapan', 'Tersembunyi', 'Dikirim'],
    ...wishes.map((wish) => [
      wish.name,
      ATTENDANCE[wish.attendance]?.label ?? '',
      wish.message,
      wish.hidden ? 'Ya' : 'Tidak',
      formatDate(wish.created_at),
    ]),
  ];
  // BOM agar Excel membaca berkas sebagai UTF-8; titik koma adalah pemisah bawaan Excel Indonesia.
  const content = `\uFEFF${rows.map((row) => row.map(csvCell).join(';')).join('\r\n')}\r\n`;
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'ucapan-rsvp.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function WishesPanel() {
  const [wishes, setWishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('semua');
  const [limit, setLimit] = useState(PAGE);
  const [busy, setBusy] = useState([]);
  const [rowError, setRowError] = useState(null);
  const requestRef = useRef(0);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    setLoading(true);
    setLoadError('');
    setRowError(null);
    try {
      const rows = await fetchAll();
      if (request !== requestRef.current) return;
      setWishes(rows);
      setLoaded(true);
    } catch (error) {
      if (request !== requestRef.current) return;
      setLoadError(explainError(error));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totals = useMemo(
    () => [
      { label: 'Hadir', value: wishes.filter((wish) => wish.attendance === 'hadir').length },
      {
        label: 'Berhalangan',
        value: wishes.filter((wish) => wish.attendance === 'tidak_hadir').length,
      },
      { label: 'Total ucapan', value: wishes.length },
      { label: 'Tersembunyi', value: wishes.filter((wish) => wish.hidden).length },
    ],
    [wishes]
  );

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const { match } = FILTERS.find((item) => item.id === filter);
    return wishes.filter(
      (wish) =>
        match(wish) &&
        (!needle || `${wish.name}\n${wish.message}`.toLowerCase().includes(needle))
    );
  }, [wishes, query, filter]);

  // Perubahan yang ditolak RLS tidak menghasilkan error, hanya nol baris.
  const mutate = async (wish, run, apply) => {
    setBusy((ids) => [...ids, wish.id]);
    setRowError(null);
    const { data, error } = await run(adminClient.from(WISH_TABLE))
      .eq('id', wish.id)
      .select('id');
    setBusy((ids) => ids.filter((id) => id !== wish.id));

    if (error || data.length === 0) {
      setRowError({ id: wish.id, text: error ? explainError(error) : UNCHANGED });
      return;
    }
    setWishes(apply);
  };

  const toggleHidden = (wish) => {
    const hidden = !wish.hidden;
    mutate(
      wish,
      (table) => table.update({ hidden }),
      (list) => list.map((item) => (item.id === wish.id ? { ...item, hidden } : item))
    );
  };

  const remove = (wish) => {
    const sure = window.confirm(
      `Hapus permanen ucapan dari "${wish.name}"? Tindakan ini tidak bisa dibatalkan.`
    );
    if (!sure) return;
    mutate(
      wish,
      (table) => table.delete(),
      (list) => list.filter((item) => item.id !== wish.id)
    );
  };

  const changeFilter = (id) => {
    setFilter(id);
    setLimit(PAGE);
  };

  return (
    <Card
      title="Ucapan & RSVP"
      description="Ucapan yang disembunyikan tidak tampil di undangan."
      actions={
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn-outline"
            onClick={load}
            disabled={loading || busy.length > 0}
          >
            {loading ? 'Memuat…' : 'Muat ulang'}
          </button>
          <button
            type="button"
            className="btn-outline"
            onClick={() => downloadCsv(wishes)}
            disabled={wishes.length === 0}
          >
            Unduh CSV
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <Notice tone="error">{loadError}</Notice>
        {!loaded && loading && <p className="text-sm text-muted">Memuat ucapan…</p>}

        {loaded && (
          <>
            <div>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {totals.map((total) => (
                  <div key={total.label} className="flex flex-col border border-line bg-sand/60 p-3 text-center">
                    <dt className="order-2 mt-1 text-xs text-muted">{total.label}</dt>
                    <dd className="order-1 font-display text-3xl font-medium lining-nums leading-none text-olive">
                      {total.value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-xs text-muted">
                Kehadiran dihitung per ucapan, termasuk yang disembunyikan: tamu yang mengirim dua
                kali terhitung dua.
              </p>
            </div>

            <div className="space-y-3">
              <input
                type="search"
                aria-label="Cari nama atau ucapan"
                placeholder="Cari nama atau ucapan"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setLimit(PAGE);
                }}
                className="admin-input"
              />
              <div role="group" aria-label="Saring ucapan" className="flex flex-wrap gap-2">
                {FILTERS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={filter === item.id}
                    onClick={() => changeFilter(item.id)}
                    className={filter === item.id ? 'btn' : 'btn-outline'}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {matches.length === 0 ? (
              <p className="text-sm text-muted">
                {wishes.length === 0 ? 'Belum ada ucapan.' : 'Tidak ada ucapan yang cocok.'}
              </p>
            ) : (
              <ul className="space-y-3">
                {matches.slice(0, limit).map((wish) => {
                  const pending = busy.includes(wish.id);
                  const attendance = ATTENDANCE[wish.attendance];
                  return (
                    <li
                      key={wish.id}
                      className={`break-words border border-line p-4 ${wish.hidden ? 'bg-sand/60' : ''}`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="min-w-0 font-display text-xl font-medium leading-snug">
                          {wish.name}
                        </p>
                        {attendance && (
                          <span className={`rounded-full px-3 py-1 text-xs ${attendance.badge}`}>
                            {attendance.label}
                          </span>
                        )}
                        {wish.hidden && (
                          <span className="rounded-full border border-muted/50 px-3 py-1 text-xs text-muted">
                            Tersembunyi
                          </span>
                        )}
                      </div>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">
                        {wish.message}
                      </p>
                      <p className="mt-2 text-xs text-muted">{formatDate(wish.created_at)}</p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="btn-outline"
                          disabled={pending || loading}
                          onClick={() => toggleHidden(wish)}
                        >
                          {wish.hidden ? 'Tampilkan' : 'Sembunyikan'}
                        </button>
                        <button
                          type="button"
                          className="btn-outline border-red-800/40 text-red-800 hover:border-red-800 hover:bg-red-800"
                          disabled={pending || loading}
                          onClick={() => remove(wish)}
                        >
                          Hapus
                        </button>
                      </div>
                      {rowError?.id === wish.id && (
                        <div className="mt-3">
                          <Notice tone="error">{rowError.text}</Notice>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            {matches.length > limit && (
              <button
                type="button"
                className="btn-outline w-full"
                onClick={() => setLimit((value) => value + PAGE)}
              >
                Muat lebih banyak ({matches.length - limit} lagi)
              </button>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
