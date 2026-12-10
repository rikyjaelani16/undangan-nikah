import { greetingFor } from '../lib/guest';
import { useCallback, useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import api from '../lib/backend';
import { checkinUrl, inviteUrl } from '../lib/code';
import { csvToObjects, downloadText, toCSV } from '../lib/csv';
import { normalizePhone } from '../lib/phone';
import { CategoryChip, Modal, QrImage, Spinner, copyText, useToast } from '../ui';
import { formatDateTime } from '../hooks';

const EMPTY = { name: '', greeting: '', organization: '', phone: '', category_id: '', max_pax: 2, notes: '' };

export const RSVP_LABEL = {
  pending: ['Belum jawab', 'bg-white/10 text-white/70'],
  yes: ['Hadir', 'bg-green-900/60 text-green-300'],
  no: ['Tidak hadir', 'bg-red-900/50 text-red-300'],
};
export const WA_LABEL = {
  pending: ['WA belum', 'bg-white/10 text-white/60'],
  sent: ['WA terkirim', 'bg-sky-900/60 text-sky-300'],
  failed: ['WA gagal', 'bg-red-900/50 text-red-300'],
  skipped: ['WA dilewati', 'bg-yellow-900/50 text-yellow-200'],
};

function Badge([text, cls]) {
  return <span className={`chip ${cls}`}>{text}</span>;
}

function GuestForm({ initial, categories, onSave, onClose }) {
  const [g, setG] = useState(initial);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setG({ ...g, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSave({ ...g, organization: g.organization?.trim() || null, max_pax: Number(g.max_pax) || 1, category_id: g.category_id || null, phone: g.phone?.trim() || null });
      onClose();
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="label">Sapaan</label>
          <input className="input" list="greetings" value={g.greeting || ''} onChange={set('greeting')} placeholder="Bapak" />
          <datalist id="greetings">
            {['Bapak', 'Ibu', 'Bapak/Ibu', 'Kak', 'Mas', 'Mbak', 'Om', 'Tante', 'Saudara/i'].map((x) => (
              <option key={x} value={x} />
            ))}
          </datalist>
        </div>
        <div className="col-span-2">
          <label className="label">Nama tamu *</label>
          <input className="input" value={g.name} onChange={set('name')} required autoFocus />
        </div>
      </div>
      <div>
        <label className="label">Instansi / asal (tampil di TV: &quot;Dari …&quot;)</label>
        <input className="input" value={g.organization || ''} onChange={set('organization')} placeholder="PT TMMIN" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">No. WhatsApp</label>
          <input className="input" inputMode="tel" value={g.phone || ''} onChange={set('phone')} placeholder="0812xxxx" />
          {g.phone && !normalizePhone(g.phone) && <p className="mt-1 text-xs text-red-400">Nomor tidak valid</p>}
        </div>
        <div>
          <label className="label">Maks. orang</label>
          <input className="input" type="number" min={1} max={20} value={g.max_pax} onChange={set('max_pax')} />
        </div>
      </div>
      <div>
        <label className="label">Kategori</label>
        <select className="input" value={g.category_id || ''} onChange={set('category_id')}>
          <option value="">— Tanpa kategori —</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Catatan internal</label>
        <input className="input" value={g.notes || ''} onChange={set('notes')} placeholder="mis. meja 3, teman kantor" />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn-ghost" onClick={onClose}>
          Batal
        </button>
        <button className="btn-primary" disabled={busy}>
          {busy ? 'Menyimpan…' : 'Simpan'}
        </button>
      </div>
    </form>
  );
}

async function downloadQr(guest) {
  const url = await QRCode.toDataURL(checkinUrl(guest.code), { width: 800, margin: 2 });
  const a = document.createElement('a');
  a.href = url;
  a.download = `QR-${guest.name.replace(/[^\w]+/g, '_')}-${guest.code}.png`;
  a.click();
}

function QrPanel({ guest, category }) {
  const toast = useToast();
  return (
    <div className="space-y-4 text-center">
      <div className="mx-auto w-fit rounded-lg bg-white p-3">
        <QrImage value={checkinUrl(guest.code)} size={240} />
      </div>
      <div>
        <p className="text-lg font-bold">{guest.name}</p>
        <CategoryChip category={category} />
        <p className="mt-1 font-mono text-sm text-muted">{guest.code}</p>
      </div>
      <div className="rounded-md bg-black/40 p-2 text-left text-xs break-all text-white/80">{inviteUrl(guest.code)}</div>
      <div className="flex flex-wrap justify-center gap-2">
        <button
          className="btn-ghost btn-sm"
          onClick={async () => {
            await copyText(inviteUrl(guest.code));
            toast('Link undangan disalin');
          }}
        >
          Salin link undangan
        </button>
        <a className="btn-ghost btn-sm" href={inviteUrl(guest.code)} target="_blank" rel="noreferrer">
          Buka undangan
        </a>
        <button className="btn-light btn-sm" onClick={() => downloadQr(guest)}>
          Unduh QR
        </button>
      </div>
      <p className="text-xs text-muted">QR berisi link check-in. Discan oleh penerima tamu lewat menu Check-in, lalu nama tamu tampil di layar TV.</p>
    </div>
  );
}

function ImportPanel({ categories, onDone }) {
  const toast = useToast();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const rows = useMemo(() => csvToObjects(text), [text]);
  const pick = (r, keys) => keys.map((k) => r[k]).find((v) => v !== undefined && v !== '') || '';
  const parsed = rows
    .map((r) => ({
      name: pick(r, ['nama', 'name', 'nama tamu']),
      greeting: pick(r, ['sapaan', 'greeting', 'panggilan']),
      organization: pick(r, ['instansi', 'asal', 'perusahaan', 'organisasi', 'organization', 'company']),
      phone: pick(r, ['no_wa', 'no wa', 'wa', 'whatsapp', 'telepon', 'hp', 'phone', 'no hp', 'nomor']),
      category: pick(r, ['kategori', 'category', 'grup', 'group']),
      max_pax: Number(pick(r, ['max_tamu', 'maks', 'pax', 'jumlah', 'max_pax'])) || 2,
      notes: pick(r, ['catatan', 'notes', 'keterangan']),
    }))
    .filter((r) => r.name);

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (f) setText(await f.text());
  };

  const run = async () => {
    setBusy(true);
    try {
      const map = new Map(categories.flatMap((c) => [[c.name.toLowerCase(), c.id], [c.slug, c.id]]));
      for (const r of parsed) {
        const key = r.category.trim().toLowerCase();
        if (key && !map.has(key)) {
          const slug = key.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `kategori-${map.size}`;
          const created = await api.upsertCategory({ name: r.category.trim(), slug, color: '#A3A1A1', badge: r.category.trim().toUpperCase(), style: 'classic', welcome_title: 'Selamat Datang', welcome_message: '', show_on_tv: true, tv_duration: 6, sort: 99 });
          map.set(key, created.id);
        }
      }
      await api.insertGuests(
        parsed.map((r) => ({
          name: r.name,
          greeting: r.greeting || null,
          organization: r.organization || null,
          phone: r.phone || null,
          category_id: map.get(r.category.trim().toLowerCase()) || null,
          max_pax: r.max_pax,
          notes: r.notes || null,
        }))
      );
      toast(`${parsed.length} tamu diimpor`);
      onDone();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const template = 'nama,sapaan,instansi,no_wa,kategori,max_tamu,catatan\nBudi Santoso,Kak,,081234567890,Teman,2,\nAgung Satriyo,Bapak,PT TMMIN,081298765432,VIP,2,meja 1';
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">
        Tempel dari Excel/Google Sheets atau unggah file CSV. Kolom yang dikenali: <b>nama</b>, sapaan, instansi, no_wa, kategori, max_tamu, catatan. Kategori yang belum ada akan dibuat otomatis.
      </p>
      <div className="flex flex-wrap gap-2">
        <input type="file" accept=".csv,.txt" onChange={onFile} className="text-xs" />
        <button className="btn-ghost btn-sm" onClick={() => downloadText('template-tamu.csv', template)}>
          Unduh template CSV
        </button>
      </div>
      <textarea className="input font-mono text-xs" rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder={template} />
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">{parsed.length} baris siap diimpor</span>
        <button className="btn-primary" disabled={!parsed.length || busy} onClick={run}>
          {busy ? 'Mengimpor…' : 'Impor'}
        </button>
      </div>
    </div>
  );
}

export default function Guests() {
  const toast = useToast();
  const [guests, setGuests] = useState(null);
  const [cats, setCats] = useState([]);
  const [q, setQ] = useState('');
  const [fCat, setFCat] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [sel, setSel] = useState(new Set());
  const [editing, setEditing] = useState(null);
  const [qrGuest, setQrGuest] = useState(null);
  const [importing, setImporting] = useState(false);

  const load = useCallback(async () => {
    const [g, c] = await Promise.all([api.listGuests(), api.listCategories()]);
    setGuests(g);
    setCats(c);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const catById = useMemo(() => Object.fromEntries(cats.map((c) => [c.id, c])), [cats]);
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (guests || []).filter((g) => {
      if (s && !`${g.name} ${g.organization || ''} ${g.phone || ''} ${g.code} ${g.notes || ''}`.toLowerCase().includes(s)) return false;
      if (fCat === '_none' ? g.category_id : fCat && g.category_id !== fCat) return false;
      switch (fStatus) {
        case 'yes':
        case 'no':
        case 'pending':
          return g.rsvp_status === fStatus;
        case 'in':
          return !!g.checked_in_at;
        case 'notin':
          return !g.checked_in_at;
        case 'wa_pending':
          return g.wa_status === 'pending';
        case 'wa_sent':
          return g.wa_status === 'sent';
        case 'wa_failed':
          return g.wa_status === 'failed';
        case 'nophone':
          return !normalizePhone(g.phone);
        default:
          return true;
      }
    });
  }, [guests, q, fCat, fStatus]);

  const save = async (g) => {
    try {
      await api.upsertGuest(g);
      toast(g.id ? 'Tamu diperbarui' : 'Tamu ditambahkan');
      load();
    } catch (e) {
      toast(e.message, 'error');
      throw e;
    }
  };

  const toggle = (id) => {
    const n = new Set(sel);
    n.has(id) ? n.delete(id) : n.add(id);
    setSel(n);
  };
  const allSelected = filtered.length > 0 && filtered.every((g) => sel.has(g.id));

  const bulk = async (action, value) => {
    const ids = [...sel];
    if (!ids.length) return;
    if (action === 'delete' && !window.confirm(`Hapus ${ids.length} tamu? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      if (action === 'delete') await api.deleteGuests(ids);
      if (action === 'category') await api.updateGuests(ids, { category_id: value || null });
      if (action === 'wa_reset') await api.updateGuests(ids, { wa_status: 'pending' });
      toast('Berhasil');
      setSel(new Set());
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const exportCsv = () => {
    const cols = [
      { label: 'nama', get: (g) => g.name },
      { label: 'sapaan', get: (g) => g.greeting },
      { label: 'instansi', get: (g) => g.organization },
      { label: 'no_wa', get: (g) => g.phone },
      { label: 'kategori', get: (g) => catById[g.category_id]?.name },
      { label: 'max_tamu', get: (g) => g.max_pax },
      { label: 'kode', get: (g) => g.code },
      { label: 'link_undangan', get: (g) => inviteUrl(g.code) },
      { label: 'rsvp', get: (g) => g.rsvp_status },
      { label: 'rsvp_jumlah', get: (g) => g.rsvp_pax },
      { label: 'rsvp_catatan', get: (g) => g.rsvp_message },
      { label: 'check_in', get: (g) => g.checked_in_at },
      { label: 'check_in_jumlah', get: (g) => g.checked_in_pax },
      { label: 'wa_status', get: (g) => g.wa_status },
      { label: 'catatan', get: (g) => g.notes },
    ];
    downloadText(`tamu-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(filtered, cols));
  };

  if (!guests) return <Spinner />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Tamu</h1>
          <p className="text-sm text-muted">
            {guests.length} undangan · tiap tamu punya link & QR unik
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={() => setImporting(true)}>
            ⬆ Impor
          </button>
          <button className="btn-ghost" onClick={exportCsv}>
            ⬇ Ekspor
          </button>
          <button className="btn-primary" onClick={() => setEditing(EMPTY)}>
            + Tambah tamu
          </button>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <input className="input" placeholder="Cari nama, nomor, kode…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={fCat} onChange={(e) => setFCat(e.target.value)}>
          <option value="">Semua kategori</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
          <option value="_none">Tanpa kategori</option>
        </select>
        <select className="input" value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
          <option value="">Semua status</option>
          <option value="yes">RSVP: hadir</option>
          <option value="no">RSVP: tidak hadir</option>
          <option value="pending">RSVP: belum jawab</option>
          <option value="in">Sudah check-in</option>
          <option value="notin">Belum check-in</option>
          <option value="wa_pending">WA belum dikirim</option>
          <option value="wa_sent">WA terkirim</option>
          <option value="wa_failed">WA gagal</option>
          <option value="nophone">Tanpa nomor WA valid</option>
        </select>
      </div>

      {sel.size > 0 && (
        <div className="sticky top-14 z-20 flex flex-wrap items-center gap-2 rounded-lg bg-brand/20 p-2 text-sm ring-1 ring-brand/40 md:top-2">
          <b className="px-2">{sel.size} dipilih</b>
          <select className="input w-auto py-1 text-xs" value="" onChange={(e) => bulk('category', e.target.value === '_none' ? '' : e.target.value)}>
            <option value="">Pindah kategori…</option>
            {cats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            <option value="_none">Tanpa kategori</option>
          </select>
          <button className="btn-ghost btn-sm" onClick={() => bulk('wa_reset')}>
            Reset status WA
          </button>
          <button className="btn-danger btn-sm" onClick={() => bulk('delete')}>
            Hapus
          </button>
          <button className="btn-sm ml-auto text-muted underline" onClick={() => setSel(new Set())}>
            Batal
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-white/10">
        <div className="hidden grid-cols-[32px_1.6fr_1fr_1fr_1.4fr_auto] gap-3 bg-panel px-3 py-2 text-xs uppercase tracking-wide text-muted md:grid">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={() => setSel(allSelected ? new Set() : new Set(filtered.map((g) => g.id)))}
          />
          <span>Nama</span>
          <span>Kategori</span>
          <span>Kontak</span>
          <span>Status</span>
          <span className="text-right">Aksi</span>
        </div>
        <ul className="divide-y divide-white/5">
          {filtered.map((g) => (
            <li key={g.id} className="grid grid-cols-[24px_1fr] gap-3 px-3 py-3 text-sm md:grid-cols-[32px_1.6fr_1fr_1fr_1.4fr_auto] md:items-center">
              <input type="checkbox" checked={sel.has(g.id)} onChange={() => toggle(g.id)} className="mt-1 md:mt-0" />
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {greetingFor(g) && <span className="font-normal text-muted">{greetingFor(g)} </span>}
                  {g.name}
                </p>
                <p className="font-mono text-[11px] text-muted">
                  {g.organization ? `${g.organization} · ` : ''}{g.code} · maks {g.max_pax} org {g.notes ? `· ${g.notes}` : ''}
                </p>
              </div>
              <div className="col-start-2 md:col-start-auto">
                <CategoryChip category={catById[g.category_id]} />
              </div>
              <div className="col-start-2 text-xs text-white/80 md:col-start-auto">
                {g.phone || <span className="text-muted">—</span>}
                {g.opened_at && <p className="text-[11px] text-muted">dibuka {g.open_count}× </p>}
              </div>
              <div className="col-start-2 flex flex-wrap gap-1 md:col-start-auto">
                {Badge(RSVP_LABEL[g.rsvp_status] || RSVP_LABEL.pending)}
                {g.rsvp_status === 'yes' && <span className="chip bg-white/5 text-white/70">{g.rsvp_pax} org</span>}
                {g.checked_in_at ? (
                  <span className="chip bg-brand/30 text-red-200" title={formatDateTime(g.checked_in_at)}>
                    ✓ Check-in {g.checked_in_pax} org
                  </span>
                ) : null}
                {Badge(WA_LABEL[g.wa_status] || WA_LABEL.pending)}
              </div>
              <div className="col-start-2 flex flex-wrap gap-1 md:col-start-auto md:justify-end">
                <button className="btn-ghost btn-sm" onClick={() => setQrGuest(g)}>
                  QR / Link
                </button>
                <button className="btn-ghost btn-sm" onClick={() => setEditing(g)}>
                  Edit
                </button>
              </div>
            </li>
          ))}
          {!filtered.length && <li className="p-6 text-center text-sm text-muted">Tidak ada tamu yang cocok.</li>}
        </ul>
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit tamu' : 'Tambah tamu'}>
        {editing && (
          <>
            <GuestForm initial={editing} categories={cats} onSave={save} onClose={() => setEditing(null)} />
            {editing.id && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                {editing.checked_in_at && (
                  <button
                    className="btn-ghost btn-sm"
                    onClick={async () => {
                      await api.undoCheckin(editing.id);
                      toast('Check-in dibatalkan');
                      setEditing(null);
                      load();
                    }}
                  >
                    Batalkan check-in
                  </button>
                )}
                <button
                  className="btn-danger btn-sm ml-auto"
                  onClick={async () => {
                    if (!window.confirm(`Hapus ${editing.name}?`)) return;
                    await api.deleteGuests([editing.id]);
                    toast('Tamu dihapus');
                    setEditing(null);
                    load();
                  }}
                >
                  Hapus tamu
                </button>
              </div>
            )}
          </>
        )}
      </Modal>
      <Modal open={!!qrGuest} onClose={() => setQrGuest(null)} title="QR & link undangan">
        {qrGuest && <QrPanel guest={qrGuest} category={catById[qrGuest.category_id]} />}
      </Modal>
      <Modal open={importing} onClose={() => setImporting(false)} title="Impor tamu" wide>
        <ImportPanel
          categories={cats}
          onDone={() => {
            setImporting(false);
            load();
          }}
        />
      </Modal>
    </div>
  );
}
