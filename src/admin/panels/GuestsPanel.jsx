import { useCallback, useEffect, useState } from 'react';
import adminClient from '../adminClient';
import { explainError } from '../errors';
import { Card, Field, Notice } from '../ui';
import { buildContent, CONTENT_TABLE } from '../../lib/content';
import { formatLongDate } from '../../lib/date';

const TABLE = 'nikah_tamu';
const NAME_MAX = 60;
const PHONE_MAX = 20;
// PostgREST mengembalikan paling banyak 1000 baris per permintaan.
const PAGE_SIZE = 1000;
const INSERT_CHUNK = 500;
const SHOW_STEP = 100;

const SITE_KEY = 'undangan-admin-situs';
const TEMPLATE_KEY = 'undangan-admin-templat-wa';

const DEFAULT_TEMPLATE = `Assalamu’alaikum Wr. Wb.

Kepada Yth. {nama}

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara pernikahan kami, {mempelai}, pada {tanggal}.

Informasi lengkap acara dapat dilihat pada tautan berikut:
{link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Terima kasih.
Wassalamu’alaikum Wr. Wb.`;

const readSetting = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeSetting = (key, value) => {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Penyimpanan browser diblokir: pengaturan berlaku sampai halaman ditutup.
  }
};

const cleanName = (value) => value.trim().replace(/\s+/g, ' ');
const cleanPhone = (value) => value.trim().replace(/[^\d+]/g, '');

// Hanya angka dan tanda baca telepon, minimal 8 angka, supaya gelar "S.T." tidak ikut.
const looksLikePhone = (value) =>
  /^\+?[\d\s().-]+$/.test(value) && value.replace(/\D/g, '').length >= 8;

/** "0812…", "+62 812…", "62812…", atau "812…" menjadi "62812…". */
const toWaNumber = (value) => {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('620')) return `62${digits.slice(3)}`;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8') && !value.trim().startsWith('+')) return `62${digits}`;
  return digits;
};

const guestKey = (nama, noWa) => `${cleanName(nama).toLowerCase()}|${toWaNumber(noWa)}`;

/** Satu baris "Nama" atau "Nama, 08xxx" (juga titik koma atau tab dari spreadsheet). */
const parseLine = (line) => {
  const match = line.match(/^(.*)[,;\t]([^,;\t]*)$/);
  if (match) {
    const last = match[2].trim();
    if (!last || looksLikePhone(last)) {
      return { nama: cleanName(match[1].replace(/[,;\t\s]+$/, '')), no_wa: cleanPhone(last) };
    }
  }
  return { nama: cleanName(line), no_wa: '' };
};

const problemWith = ({ nama, no_wa: noWa }) => {
  if (!nama) return 'nama kosong';
  if (nama.length > NAME_MAX) return `nama lebih dari ${NAME_MAX} karakter`;
  if (noWa.length > PHONE_MAX) return 'nomor terlalu panjang';
  return '';
};

const normalizeSite = (value) => {
  const text = value.trim().replace(/[?#].*$/, '').replace(/\/+$/, '');
  if (!text) return window.location.origin;
  return /^https?:\/\//i.test(text) ? text : `https://${text}`;
};

const isLocalSite = (value) =>
  /\/\/(localhost|127\.|0\.0\.0\.0|\[::1\]|192\.168\.|10\.)/i.test(value);

async function fetchGuests() {
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await adminClient
      .from(TABLE)
      .select('id, nama, no_wa, dikirim_at, created_at')
      .order('created_at', { ascending: false })
      .order('id')
      .range(from, from + PAGE_SIZE - 1);
    if (error) return { error };
    rows.push(...data);
    if (data.length < PAGE_SIZE) return { rows };
  }
}

async function fetchContent() {
  const { data, error } = await adminClient
    .from(CONTENT_TABLE)
    .select('data')
    .eq('id', 1)
    .maybeSingle();
  return { content: buildContent(data?.data), error };
}

// RLS menolak update/delete tanpa error: nol baris berarti tidak ada yang berubah.
const NOTHING_CHANGED =
  'Tidak ada data yang berubah. Muat ulang daftar, atau periksa apakah akun ini masih admin.';

const smallButton = 'btn-outline px-4';

function AddOne({ onAdd, busy }) {
  const [nama, setNama] = useState('');
  const [noWa, setNoWa] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    const added = await onAdd([{ nama: cleanName(nama), no_wa: cleanPhone(noWa) }]);
    if (added) {
      setNama('');
      setNoWa('');
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <Field label="Nama tamu">
        <input
          type="text"
          required
          maxLength={NAME_MAX}
          value={nama}
          onChange={(event) => setNama(event.target.value)}
          className="admin-input"
          placeholder="Bapak Budi, S.T."
        />
      </Field>
      <Field label="Nomor WhatsApp (opsional)">
        <input
          type="tel"
          maxLength={PHONE_MAX + 5}
          value={noWa}
          onChange={(event) => setNoWa(event.target.value)}
          className="admin-input"
          placeholder="0812 3456 7890"
        />
      </Field>
      <button type="submit" disabled={busy} className="btn">
        Tambah
      </button>
    </form>
  );
}

function AddMany({ onAdd, busy }) {
  const [text, setText] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    const rows = text
      .split('\n')
      .filter((line) => line.trim())
      .map(parseLine);
    if (rows.length === 0) return;
    const added = await onAdd(rows);
    // Baris bermasalah dibiarkan di kotak agar bisa diperbaiki.
    if (added) {
      setText(
        rows
          .filter(problemWith)
          .map(({ nama, no_wa: noWa }) => (noWa ? `${nama}, ${noWa}` : nama))
          .join('\n')
      );
    }
  };

  return (
    <details className="mt-5 border-t border-line pt-4">
      <summary className="cursor-pointer py-2 text-sm text-olive">Tambah banyak sekaligus</summary>
      <form onSubmit={submit} className="mt-3 space-y-3">
        <Field label="Satu baris per tamu" hint="Format: Nama, 08xxxxxxxxxx. Nomor boleh dikosongkan.">
          <textarea
            rows={6}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="admin-input"
            placeholder={'Budi Santoso, S.T., 081234567890\nKeluarga Ibu Sari'}
          />
        </Field>
        <button type="submit" disabled={busy || !text.trim()} className="btn">
          Tambahkan semua
        </button>
      </form>
    </details>
  );
}

function EditGuest({ guest, onSave, onCancel, busy }) {
  const [nama, setNama] = useState(guest.nama);
  const [noWa, setNoWa] = useState(guest.no_wa);

  const submit = (event) => {
    event.preventDefault();
    onSave(guest, { nama: cleanName(nama), no_wa: cleanPhone(noWa) });
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <Field label="Nama tamu">
        <input
          type="text"
          required
          autoFocus
          maxLength={NAME_MAX}
          value={nama}
          onChange={(event) => setNama(event.target.value)}
          className="admin-input"
        />
      </Field>
      <Field label="Nomor WhatsApp (opsional)">
        <input
          type="tel"
          maxLength={PHONE_MAX + 5}
          value={noWa}
          onChange={(event) => setNoWa(event.target.value)}
          className="admin-input"
        />
      </Field>
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="btn">
          Simpan
        </button>
        <button type="button" onClick={onCancel} className="btn-outline">
          Batal
        </button>
      </div>
    </form>
  );
}

export default function GuestsPanel() {
  const [guests, setGuests] = useState([]);
  const [status, setStatus] = useState('loading');
  const [content, setContent] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('semua');
  const [shown, setShown] = useState(SHOW_STEP);
  const [editingId, setEditingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [siteInput, setSiteInput] = useState(
    () => readSetting(SITE_KEY) ?? window.location.origin
  );
  const [template, setTemplate] = useState(() => readSetting(TEMPLATE_KEY) ?? DEFAULT_TEMPLATE);

  const load = useCallback(async () => {
    const [list, loaded] = await Promise.all([fetchGuests(), fetchContent()]);
    setContent(loaded.content);
    if (list.error) {
      setStatus('error');
      setNotice({ tone: 'error', text: explainError(list.error) });
      return;
    }
    setGuests(list.rows);
    setStatus('ready');
    setNotice(
      loaded.error
        ? {
            tone: 'error',
            text: `Isi undangan gagal dimuat, pesan WA memakai data bawaan. ${explainError(loaded.error)}`,
          }
        : null
    );
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const site = normalizeSite(siteInput);
  const linkFor = (nama) => `${site}/?to=${encodeURIComponent(nama)}`;

  const messageFor = (nama) => {
    const values = {
      nama,
      link: linkFor(nama),
      mempelai: [content?.mempelai?.wanita?.panggilan, content?.mempelai?.pria?.panggilan]
        .filter(Boolean)
        .join(' & '),
      tanggal: content?.tanggal ? formatLongDate(content.tanggal) : '',
    };
    return template.replace(/\{(nama|link|mempelai|tanggal)\}/g, (_, key) => values[key]);
  };

  const waUrl = (guest) => {
    const number = toWaNumber(guest.no_wa);
    return `https://wa.me/${number}?text=${encodeURIComponent(messageFor(guest.nama))}`;
  };

  const fail = (error) => setNotice({ tone: 'error', text: explainError(error) });

  const addGuests = async (rows) => {
    const seen = new Set(guests.map((guest) => guestKey(guest.nama, guest.no_wa)));
    const fresh = [];
    const duplicates = [];
    const invalid = [];

    for (const row of rows) {
      const problem = problemWith(row);
      if (problem) {
        invalid.push(`${row.nama || '(tanpa nama)'} — ${problem}`);
        continue;
      }
      const key = guestKey(row.nama, row.no_wa);
      if (seen.has(key)) duplicates.push(row.nama);
      else {
        seen.add(key);
        fresh.push(row);
      }
    }

    setBusy(true);
    setNotice(null);
    const inserted = [];
    let failure = null;
    for (let start = 0; start < fresh.length && !failure; start += INSERT_CHUNK) {
      const { data, error } = await adminClient
        .from(TABLE)
        .insert(fresh.slice(start, start + INSERT_CHUNK))
        .select('id, nama, no_wa, dikirim_at, created_at');
      if (error) failure = error;
      else inserted.push(...data);
    }
    setBusy(false);
    if (inserted.length) setGuests((list) => [...inserted, ...list]);

    const parts = [`${inserted.length} tamu ditambahkan.`];
    if (duplicates.length) {
      parts.push(`${duplicates.length} duplikat dilewati: ${duplicates.slice(0, 5).join('; ')}${duplicates.length > 5 ? '; …' : ''}.`);
    }
    if (invalid.length) {
      parts.push(`${invalid.length} baris ditolak: ${invalid.slice(0, 5).join('; ')}${invalid.length > 5 ? '; …' : ''}.`);
    }
    if (failure) parts.push(explainError(failure));
    setNotice({
      tone: failure || invalid.length ? 'error' : inserted.length ? 'success' : 'info',
      text: parts.join(' '),
    });
    return !failure;
  };

  const updateGuest = async (id, changes) => {
    const { data, error } = await adminClient
      .from(TABLE)
      .update(changes)
      .eq('id', id)
      .select('id, nama, no_wa, dikirim_at, created_at');
    if (error) {
      fail(error);
      return false;
    }
    if (!data.length) {
      setNotice({ tone: 'error', text: NOTHING_CHANGED });
      return false;
    }
    setGuests((list) => list.map((guest) => (guest.id === id ? data[0] : guest)));
    return true;
  };

  const saveEdit = async (guest, changes) => {
    const problem = problemWith(changes);
    if (problem) {
      setNotice({ tone: 'error', text: `Belum disimpan: ${problem}.` });
      return;
    }
    const key = guestKey(changes.nama, changes.no_wa);
    if (guests.some((other) => other.id !== guest.id && guestKey(other.nama, other.no_wa) === key)) {
      setNotice({ tone: 'error', text: 'Tamu dengan nama dan nomor yang sama sudah ada.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    const saved = await updateGuest(guest.id, changes);
    setBusy(false);
    if (saved) setEditingId(null);
  };

  const setSent = (guest, sent) =>
    updateGuest(guest.id, { dikirim_at: sent ? new Date().toISOString() : null });

  const remove = async (guest) => {
    if (!window.confirm(`Hapus tamu "${guest.nama}" dari daftar?`)) return;
    const { data, error } = await adminClient.from(TABLE).delete().eq('id', guest.id).select('id');
    if (error) return fail(error);
    if (!data.length) return setNotice({ tone: 'error', text: NOTHING_CHANGED });
    setGuests((list) => list.filter((item) => item.id !== guest.id));
    setNotice({ tone: 'success', text: `${guest.nama} dihapus.` });
  };

  const copyLink = async (guest) => {
    const link = linkFor(guest.nama);
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(guest.id);
    } catch {
      window.prompt('Salin link berikut:', link);
    }
  };

  const changeSite = (value) => {
    setSiteInput(value);
    writeSetting(SITE_KEY, value.trim() ? value : null);
  };

  const changeTemplate = (value) => {
    setTemplate(value);
    writeSetting(TEMPLATE_KEY, value);
  };

  const resetTemplate = () => {
    setTemplate(DEFAULT_TEMPLATE);
    writeSetting(TEMPLATE_KEY, null);
  };

  const query = search.trim().toLowerCase();
  const matches = guests.filter((guest) => {
    if (filter === 'belum' && guest.dikirim_at) return false;
    if (filter === 'sudah' && !guest.dikirim_at) return false;
    return (
      !query || guest.nama.toLowerCase().includes(query) || guest.no_wa.includes(query)
    );
  });
  const sentCount = guests.filter((guest) => guest.dikirim_at).length;

  return (
    <div className="space-y-5">
      <Card title="Tambah Tamu" description="Setiap tamu mendapat link undangan dengan namanya.">
        <AddOne onAdd={addGuests} busy={busy || status !== 'ready'} />
        <AddMany onAdd={addGuests} busy={busy || status !== 'ready'} />
      </Card>

      <Notice tone={notice?.tone}>{notice?.text}</Notice>

      <Card title="Link & Pesan WhatsApp" description="Disimpan di browser ini saja.">
        <div className="space-y-3">
          <Field label="Alamat situs undangan" hint={`Contoh link: ${linkFor('Nama Tamu')}`}>
            <input
              type="url"
              value={siteInput}
              onChange={(event) => changeSite(event.target.value)}
              className="admin-input"
              placeholder="https://undangan-anda.com"
            />
          </Field>
          {isLocalSite(site) && (
            <Notice tone="error">
              Alamat ini hanya bisa dibuka di komputer atau jaringan Anda sendiri. Ganti dengan alamat
              situs yang sudah online sebelum mengirim undangan.
            </Notice>
          )}
          <details>
            <summary className="cursor-pointer py-2 text-sm text-olive">Ubah teks pesan</summary>
            <div className="mt-3 space-y-3">
              <Field label="Templat pesan" hint="Bisa dipakai: {nama} {link} {mempelai} {tanggal}">
                <textarea
                  rows={12}
                  value={template}
                  onChange={(event) => changeTemplate(event.target.value)}
                  className="admin-input"
                />
              </Field>
              {!template.includes('{link}') && (
                <Notice tone="error">Pesan belum memuat {'{link}'}, tamu tidak akan menerima link.</Notice>
              )}
              <button type="button" onClick={resetTemplate} className="btn-outline">
                Kembalikan teks bawaan
              </button>
            </div>
          </details>
        </div>
      </Card>

      <Card
        title="Daftar Tamu"
        description={status === 'ready' ? `${guests.length} tamu, ${sentCount} sudah dikirim.` : undefined}
        actions={
          <button type="button" onClick={load} className="btn-outline">
            Muat ulang
          </button>
        }
      >
        {status === 'loading' && <p className="text-sm text-muted">Memuat daftar tamu…</p>}
        {status === 'error' && <p className="text-sm text-muted">Daftar tamu belum bisa dimuat.</p>}

        {status === 'ready' && (
          <>
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setShown(SHOW_STEP);
                }}
                className="admin-input"
                aria-label="Cari tamu"
                placeholder="Cari nama atau nomor"
              />
              <select
                value={filter}
                onChange={(event) => {
                  setFilter(event.target.value);
                  setShown(SHOW_STEP);
                }}
                className="admin-input"
                aria-label="Saring status kirim"
              >
                <option value="semua">Semua</option>
                <option value="belum">Belum dikirim</option>
                <option value="sudah">Sudah dikirim</option>
              </select>
            </div>

            {matches.length === 0 && (
              <p className="mt-4 text-sm text-muted">
                {guests.length === 0 ? 'Belum ada tamu.' : 'Tidak ada tamu yang cocok.'}
              </p>
            )}

            <ul className="mt-4 divide-y divide-line">
              {matches.slice(0, shown).map((guest) => (
                <li key={guest.id} className="py-4">
                  {editingId === guest.id ? (
                    <EditGuest
                      guest={guest}
                      busy={busy}
                      onSave={saveEdit}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="break-words text-base text-ink">{guest.nama}</p>
                          <p className="text-xs text-muted">{guest.no_wa || 'Tanpa nomor'}</p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-3 py-1 text-[11px] ${
                            guest.dikirim_at ? 'bg-olive text-paper' : 'bg-sand text-ink'
                          }`}
                        >
                          {guest.dikirim_at ? 'Terkirim' : 'Belum'}
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <a
                          href={waUrl(guest)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setSent(guest, true)}
                          className="btn px-4"
                        >
                          Kirim WhatsApp
                        </a>
                        <button type="button" onClick={() => copyLink(guest)} className={smallButton}>
                          {copiedId === guest.id ? 'Tersalin' : 'Salin link'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSent(guest, !guest.dikirim_at)}
                          className={smallButton}
                        >
                          {guest.dikirim_at ? 'Batal terkirim' : 'Tandai terkirim'}
                        </button>
                        <button type="button" onClick={() => setEditingId(guest.id)} className={smallButton}>
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(guest)}
                          className="btn-outline border-red-800/40 px-4 text-red-800 hover:border-red-800 hover:bg-red-800"
                        >
                          Hapus
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>

            {matches.length > shown && (
              <button
                type="button"
                onClick={() => setShown((count) => count + SHOW_STEP)}
                className="btn-outline mt-3 w-full"
              >
                Tampilkan lebih banyak ({matches.length - shown} lagi)
              </button>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
