import { useCallback, useEffect, useMemo, useState } from 'react';
import adminClient from '../adminClient';
import { explainError } from '../errors';
import { Card, Field, Notice } from '../ui';
import { buildContent, CONTENT_TABLE } from '../../lib/content';
import { formatLongDate } from '../../lib/date';
import { guestLink } from '../../lib/guestCode';
import CategoryChip from './guests/CategoryChip';
import QrDialog from './guests/QrDialog';
import {
  announce,
  CATEGORIES_CHANGED,
  categoryKey,
  fetchCategories,
  GUESTS_CHANGED,
} from './guests/categories';
import {
  cleanName,
  cleanPhone,
  guestKey,
  INSTANSI_MAX,
  NAME_MAX,
  parseLine,
  PHONE_MAX,
  problemWith,
  toWaNumber,
} from './guests/parse';
import { writePrintPage } from './guests/qr';

const TABLE = 'nikah_tamu';
// Kolom kode dibuat database dan tidak pernah dikirim dari aplikasi.
const COLUMNS = 'id, nama, no_wa, kode, kategori_id, instansi, dikirim_at, checkin_at, created_at';
// PostgREST mengembalikan paling banyak 1000 baris per permintaan.
const PAGE_SIZE = 1000;
const INSERT_CHUNK = 500;
const SHOW_STEP = 100;
const PRINT_WARN = 300;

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

const normalizeSite = (value) => {
  const text = value.trim().replace(/[?#].*$/, '').replace(/\/+$/, '');
  if (!text) return window.location.origin;
  return /^https?:\/\//i.test(text) ? text : `https://${text}`;
};

const isLocalSite = (value) =>
  /\/\/(localhost|127\.|0\.0\.0\.0|\[::1\]|192\.168\.|10\.)/i.test(value);

const timeFormat = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' });
const dayFormat = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' });

/** "Sudah datang 14.05", atau dengan tanggal bila bukan hari ini. */
const checkinLabel = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sudah datang';
  const sameDay = date.toDateString() === new Date().toDateString();
  return `Sudah datang ${sameDay ? '' : `${dayFormat.format(date)} `}${timeFormat.format(date)}`;
};

async function fetchGuests() {
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await adminClient
      .from(TABLE)
      .select(COLUMNS)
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

/** Hanya kolom yang boleh diisi aplikasi (lihat GRANT di setup_supabase.sql). */
const insertPayload = (row) => ({
  nama: row.nama,
  no_wa: row.no_wa,
  kategori_id: row.kategori_id || null,
  instansi: row.instansi || '',
});

// RLS menolak update/delete tanpa error: nol baris berarti tidak ada yang berubah.
const NOTHING_CHANGED =
  'Tidak ada data yang berubah. Muat ulang daftar, atau periksa apakah akun ini masih admin.';

const smallButton = 'btn-outline px-4';

function CategorySelect({ categories, value, onChange, emptyLabel = 'Tanpa kategori' }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} className="admin-input">
      <option value="">{emptyLabel}</option>
      {categories.map((category) => (
        <option key={category.id} value={category.id}>
          {category.nama}
        </option>
      ))}
    </select>
  );
}

function AddOne({ onAdd, busy, categories }) {
  const [nama, setNama] = useState('');
  const [noWa, setNoWa] = useState('');
  const [instansi, setInstansi] = useState('');
  const [kategoriId, setKategoriId] = useState('');
  // Pilihan kategori yang sudah dihapus di tab Kategori kembali ke "tanpa kategori".
  const validId = categories.some((category) => category.id === kategoriId) ? kategoriId : '';

  const submit = async (event) => {
    event.preventDefault();
    const added = await onAdd([
      {
        nama: cleanName(nama),
        no_wa: cleanPhone(noWa),
        instansi: cleanName(instansi),
        kategori_id: validId || null,
      },
    ]);
    // Kategori sengaja tidak dikosongkan: memudahkan menambah beberapa tamu sekategori.
    if (added) {
      setNama('');
      setNoWa('');
      setInstansi('');
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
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
        <Field label="Instansi (opsional)" hint="Tampil di layar TV, misalnya “Dari PT ABC”.">
          <input
            type="text"
            maxLength={INSTANSI_MAX}
            value={instansi}
            onChange={(event) => setInstansi(event.target.value)}
            className="admin-input"
            placeholder="PT ABC"
          />
        </Field>
        <Field label="Kategori" hint="Menentukan souvenir saat QR dipindai.">
          <CategorySelect categories={categories} value={validId} onChange={setKategoriId} />
        </Field>
      </div>
      <button type="submit" disabled={busy} className="btn">
        Tambah
      </button>
    </form>
  );
}

function AddMany({ onAdd, busy, categories }) {
  const [text, setText] = useState('');
  const [defaultId, setDefaultId] = useState('');
  const validDefault = categories.some((category) => category.id === defaultId) ? defaultId : '';
  const example = categories[0]?.nama ?? 'VIP';

  const submit = async (event) => {
    event.preventDefault();
    const byKey = new Map(categories.map((category) => [categoryKey(category.nama), category]));
    const rows = text
      .split('\n')
      .filter((line) => line.trim())
      .map((line) => {
        const row = parseLine(line, byKey);
        return row.kategori_id === undefined ? { ...row, kategori_id: validDefault || null } : row;
      });
    if (rows.length === 0) return;
    const added = await onAdd(rows);
    // Baris bermasalah dibiarkan di kotak agar bisa diperbaiki.
    if (added) {
      setText(
        rows
          .filter(problemWith)
          .map((row) => row.source)
          .join('\n')
      );
    }
  };

  return (
    <details className="mt-5 border-t border-line pt-4">
      <summary className="cursor-pointer py-2 text-sm text-olive">Tambah banyak sekaligus</summary>
      <form onSubmit={submit} className="mt-3 space-y-3">
        <Field
          label="Satu baris per tamu"
          hint={`Format: Nama, Nomor WA, Kategori, Instansi. Hanya nama yang wajib. Contoh: “Budi, 0812…, ${example}, PT ABC”, “Sari, , ${example}” (tanpa nomor), “Andi, 0812…, , PT ABC” (tanpa kategori). Nama kategori harus sama dengan daftar di tab Kategori.`}
        >
          <textarea
            rows={6}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="admin-input"
            placeholder={`Budi Santoso, S.T., 081234567890, ${example}, PT ABC\nKeluarga Ibu Sari\nAndi, 081298765432`}
          />
        </Field>
        <Field label="Kategori untuk baris tanpa kategori">
          <CategorySelect categories={categories} value={validDefault} onChange={setDefaultId} />
        </Field>
        <button type="submit" disabled={busy || !text.trim()} className="btn">
          Tambahkan semua
        </button>
      </form>
    </details>
  );
}

function EditGuest({ guest, category, categories, onSave, onCancel, busy }) {
  const [nama, setNama] = useState(guest.nama);
  const [noWa, setNoWa] = useState(guest.no_wa);
  const [instansi, setInstansi] = useState(guest.instansi ?? '');
  const [kategoriId, setKategoriId] = useState(category?.id ?? '');
  const validId = categories.some((item) => item.id === kategoriId) ? kategoriId : '';

  const submit = (event) => {
    event.preventDefault();
    onSave(guest, {
      nama: cleanName(nama),
      no_wa: cleanPhone(noWa),
      instansi: cleanName(instansi),
      kategori_id: validId || null,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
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
        <Field label="Instansi (opsional)">
          <input
            type="text"
            maxLength={INSTANSI_MAX}
            value={instansi}
            onChange={(event) => setInstansi(event.target.value)}
            className="admin-input"
          />
        </Field>
        <Field label="Kategori">
          <CategorySelect categories={categories} value={validId} onChange={setKategoriId} />
        </Field>
      </div>
      <p className="text-xs text-muted">
        Kode QR <span className="font-mono tracking-wider text-ink">{guest.kode}</span> tidak berubah.
      </p>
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
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState('loading');
  const [content, setContent] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('semua');
  const [categoryFilter, setCategoryFilter] = useState('semua');
  const [checkinFilter, setCheckinFilter] = useState('semua');
  const [shown, setShown] = useState(SHOW_STEP);
  const [editingId, setEditingId] = useState(null);
  const [qrId, setQrId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [siteInput, setSiteInput] = useState(
    () => readSetting(SITE_KEY) ?? window.location.origin
  );
  const [template, setTemplate] = useState(() => readSetting(TEMPLATE_KEY) ?? DEFAULT_TEMPLATE);

  const load = useCallback(async () => {
    const [list, loaded, kategori] = await Promise.all([
      fetchGuests(),
      fetchContent(),
      fetchCategories(),
    ]);
    setContent(loaded.content);
    if (!kategori.error) setCategories(kategori.categories);
    if (list.error) {
      setStatus('error');
      setNotice({ tone: 'error', text: explainError(list.error) });
      return;
    }
    setGuests(list.rows);
    setStatus('ready');
    const problems = [
      loaded.error &&
        `Isi undangan gagal dimuat, pesan WA memakai data bawaan. ${explainError(loaded.error)}`,
      kategori.error && `Kategori gagal dimuat. ${explainError(kategori.error)}`,
    ].filter(Boolean);
    setNotice(problems.length ? { tone: 'error', text: problems.join(' ') } : null);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Kategori diubah di tab Kategori: perbarui pilihan dan label di sini.
  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      const { categories: list, error } = await fetchCategories();
      if (!cancelled && !error) setCategories(list);
    };
    window.addEventListener(CATEGORIES_CHANGED, refresh);
    return () => {
      cancelled = true;
      window.removeEventListener(CATEGORIES_CHANGED, refresh);
    };
  }, []);

  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories]
  );
  // Kategori yang sudah dihapus dianggap "tanpa kategori" (database juga mengosongkannya).
  const categoryOf = (guest) => categoryById.get(guest.kategori_id) ?? null;

  const site = normalizeSite(siteInput);
  const linkFor = (guest) => guestLink(site, guest.nama, guest.kode);
  const couple = [content?.mempelai?.wanita?.panggilan, content?.mempelai?.pria?.panggilan]
    .filter(Boolean)
    .join(' & ');

  const messageFor = (guest) => {
    const values = {
      nama: guest.nama,
      link: linkFor(guest),
      mempelai: couple,
      tanggal: content?.tanggal ? formatLongDate(content.tanggal) : '',
      kategori: categoryOf(guest)?.nama ?? '',
    };
    return template.replace(/\{(nama|link|mempelai|tanggal|kategori)\}/g, (_, key) => values[key]);
  };

  const waUrl = (guest) => {
    const number = toWaNumber(guest.no_wa);
    return `https://wa.me/${number}?text=${encodeURIComponent(messageFor(guest))}`;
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
        fresh.push(insertPayload(row));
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
        .select(COLUMNS);
      if (error) failure = error;
      else inserted.push(...data);
    }
    setBusy(false);
    if (inserted.length) {
      setGuests((list) => [...inserted, ...list]);
      announce(GUESTS_CHANGED);
    }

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
      .select(COLUMNS);
    if (error) {
      fail(error);
      return false;
    }
    if (!data.length) {
      setNotice({ tone: 'error', text: NOTHING_CHANGED });
      return false;
    }
    setGuests((list) => list.map((guest) => (guest.id === id ? data[0] : guest)));
    announce(GUESTS_CHANGED);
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

  const resetCheckin = async (guest) => {
    const sure = window.confirm(
      `Batalkan check-in "${guest.nama}"? Tamu akan dianggap belum datang, dan scan berikutnya ` +
        'dihitung sebagai kedatangan pertama (souvenir bisa diberikan lagi).'
    );
    if (!sure) return;
    setNotice(null);
    if (await updateGuest(guest.id, { checkin_at: null })) {
      // Hapus juga log kedatangannya, supaya tamu hilang dari daftar "Baru Tiba" di layar TV.
      // (Database juga melakukannya lewat trigger; ini pengaman bila SQL lama masih terpasang.)
      const { error } = await adminClient.from('nikah_checkin').delete().eq('tamu_id', guest.id);
      setNotice(
        error
          ? { tone: 'error', text: `Check-in ${guest.nama} dibatalkan, tetapi log layar TV gagal dihapus: ${explainError(error)}` }
          : { tone: 'success', text: `Check-in ${guest.nama} dibatalkan dan dihapus dari layar TV.` }
      );
    }
  };

  const remove = async (guest) => {
    if (!window.confirm(`Hapus tamu "${guest.nama}" dari daftar?`)) return;
    const { data, error } = await adminClient.from(TABLE).delete().eq('id', guest.id).select('id');
    if (error) return fail(error);
    if (!data.length) return setNotice({ tone: 'error', text: NOTHING_CHANGED });
    setGuests((list) => list.filter((item) => item.id !== guest.id));
    announce(GUESTS_CHANGED);
    setNotice({ tone: 'success', text: `${guest.nama} dihapus.` });
  };

  const copyLink = async (guest) => {
    const link = linkFor(guest);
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
  // Saringan kategori yang kategorinya sudah dihapus kembali ke "semua".
  const activeCategoryFilter =
    categoryFilter === 'tanpa' || categoryById.has(categoryFilter) ? categoryFilter : 'semua';
  const matches = guests.filter((guest) => {
    if (filter === 'belum' && guest.dikirim_at) return false;
    if (filter === 'sudah' && !guest.dikirim_at) return false;
    if (checkinFilter === 'belum' && guest.checkin_at) return false;
    if (checkinFilter === 'sudah' && !guest.checkin_at) return false;
    if (activeCategoryFilter !== 'semua') {
      const id = categoryOf(guest)?.id ?? '';
      if (activeCategoryFilter === 'tanpa' ? id !== '' : id !== activeCategoryFilter) return false;
    }
    return (
      !query ||
      guest.nama.toLowerCase().includes(query) ||
      guest.no_wa.includes(query) ||
      (guest.kode ?? '').toLowerCase().includes(query) ||
      (guest.instansi ?? '').toLowerCase().includes(query)
    );
  });
  const sentCount = guests.filter((guest) => guest.dikirim_at).length;
  const arrivedCount = guests.filter((guest) => guest.checkin_at).length;
  const qrGuest = qrId ? guests.find((guest) => guest.id === qrId) : null;

  const changeList = (setter) => (event) => {
    setter(event.target.value);
    setShown(SHOW_STEP);
  };

  const printQr = async () => {
    const list = matches;
    if (
      list.length > PRINT_WARN &&
      !window.confirm(`Cetak ${list.length} kartu QR? Halaman cetak bisa butuh waktu untuk disiapkan.`)
    ) {
      return;
    }
    // Jendela dibuka langsung saat tombol diklik, supaya tidak diblokir sebagai pop-up.
    const win = window.open('', '_blank');
    if (!win) {
      setNotice({
        tone: 'error',
        text: 'Jendela cetak diblokir browser. Izinkan pop-up untuk halaman admin ini, lalu coba lagi.',
      });
      return;
    }
    win.document.write(
      '<p style="font-family:system-ui,sans-serif;padding:2rem">Menyiapkan kartu QR…</p>'
    );
    setPrinting(true);
    try {
      await writePrintPage(win, {
        title: couple,
        cards: list.map((guest) => ({
          link: linkFor(guest),
          nama: guest.nama,
          instansi: guest.instansi,
          category: categoryOf(guest),
          kode: guest.kode,
        })),
      });
    } catch (error) {
      win.close();
      setNotice({ tone: 'error', text: `Halaman cetak gagal dibuat. ${error?.message ?? ''}`.trim() });
    }
    setPrinting(false);
  };

  return (
    <div className="space-y-5">
      <Card
        title="Tambah Tamu"
        description="Setiap tamu mendapat link undangan dengan namanya dan QR pribadi untuk check-in."
      >
        <AddOne onAdd={addGuests} busy={busy || status !== 'ready'} categories={categories} />
        <AddMany onAdd={addGuests} busy={busy || status !== 'ready'} categories={categories} />
      </Card>

      <Notice tone={notice?.tone}>{notice?.text}</Notice>

      <Card title="Link & Pesan WhatsApp" description="Disimpan di browser ini saja.">
        <div className="space-y-3">
          <Field
            label="Alamat situs undangan"
            hint={`Contoh link: ${guestLink(site, 'Nama Tamu', 'ABCD2345')}`}
          >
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
              situs yang sudah online sebelum mengirim undangan atau mencetak QR.
            </Notice>
          )}
          <details>
            <summary className="cursor-pointer py-2 text-sm text-olive">Ubah teks pesan</summary>
            <div className="mt-3 space-y-3">
              <Field
                label="Templat pesan"
                hint="Bisa dipakai: {nama} {link} {mempelai} {tanggal} {kategori}. {link} sudah memuat kode QR tamu."
              >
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
        description={
          status === 'ready'
            ? `${guests.length} tamu, ${sentCount} sudah dikirim, ${arrivedCount} sudah datang.`
            : undefined
        }
        actions={
          <div className="flex flex-wrap gap-2">
            {status === 'ready' && (
              <button
                type="button"
                onClick={printQr}
                disabled={printing || matches.length === 0}
                className="btn-outline"
                title="Cetak kartu QR untuk tamu yang sedang tampil di daftar (sesuai pencarian dan saringan)"
              >
                {printing ? 'Menyiapkan…' : `Cetak QR (${matches.length})`}
              </button>
            )}
            <button type="button" onClick={load} className="btn-outline">
              Muat ulang
            </button>
          </div>
        }
      >
        {status === 'loading' && <p className="text-sm text-muted">Memuat daftar tamu…</p>}
        {status === 'error' && <p className="text-sm text-muted">Daftar tamu belum bisa dimuat.</p>}

        {status === 'ready' && (
          <>
            <div className="space-y-3">
              <input
                type="search"
                value={search}
                onChange={changeList(setSearch)}
                className="admin-input"
                aria-label="Cari tamu"
                placeholder="Cari nama, nomor, instansi, atau kode QR"
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  value={filter}
                  onChange={changeList(setFilter)}
                  className="admin-input"
                  aria-label="Saring status kirim"
                >
                  <option value="semua">Semua status kirim</option>
                  <option value="belum">Belum dikirim</option>
                  <option value="sudah">Sudah dikirim</option>
                </select>
                <select
                  value={activeCategoryFilter}
                  onChange={changeList(setCategoryFilter)}
                  className="admin-input"
                  aria-label="Saring kategori"
                >
                  <option value="semua">Semua kategori</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.nama}
                    </option>
                  ))}
                  <option value="tanpa">Tanpa kategori</option>
                </select>
                <select
                  value={checkinFilter}
                  onChange={changeList(setCheckinFilter)}
                  className="admin-input"
                  aria-label="Saring kehadiran"
                >
                  <option value="semua">Semua kehadiran</option>
                  <option value="sudah">Sudah datang</option>
                  <option value="belum">Belum datang</option>
                </select>
              </div>
            </div>

            {matches.length === 0 && (
              <p className="mt-4 text-sm text-muted">
                {guests.length === 0 ? 'Belum ada tamu.' : 'Tidak ada tamu yang cocok.'}
              </p>
            )}

            <ul className="mt-4 divide-y divide-line">
              {matches.slice(0, shown).map((guest) => {
                const category = categoryOf(guest);
                return (
                  <li key={guest.id} className="py-4">
                    {editingId === guest.id ? (
                      <EditGuest
                        guest={guest}
                        category={category}
                        categories={categories}
                        busy={busy}
                        onSave={saveEdit}
                        onCancel={() => setEditingId(null)}
                      />
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="break-words text-base text-ink">{guest.nama}</p>
                              <CategoryChip category={category} />
                            </div>
                            {guest.instansi && (
                              <p className="break-words text-sm text-muted">{guest.instansi}</p>
                            )}
                            <p className="text-xs text-muted">
                              {guest.no_wa || 'Tanpa nomor'}
                              {' · '}
                              <span className="font-mono tracking-wider text-ink" title="Kode QR">
                                {guest.kode}
                              </span>
                            </p>
                            {guest.checkin_at && (
                              <p className="text-xs font-medium text-olive">{checkinLabel(guest.checkin_at)}</p>
                            )}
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
                            onClick={() => setQrId(guest.id)}
                            className={smallButton}
                            aria-haspopup="dialog"
                          >
                            QR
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
                          {guest.checkin_at && (
                            <button type="button" onClick={() => resetCheckin(guest)} className={smallButton}>
                              Reset check-in
                            </button>
                          )}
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
                );
              })}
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

      {qrGuest && (
        <QrDialog
          key={qrGuest.id}
          guest={qrGuest}
          category={categoryOf(qrGuest)}
          link={linkFor(qrGuest)}
          title={couple}
          onClose={() => setQrId(null)}
        />
      )}
    </div>
  );
}
