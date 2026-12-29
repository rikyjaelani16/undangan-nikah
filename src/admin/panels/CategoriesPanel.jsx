import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import adminClient from '../adminClient';
import { explainError } from '../errors';
import { Card, Field, Notice } from '../ui';
import {
  announce,
  CATEGORIES_CHANGED,
  CATEGORY_COLUMNS,
  CATEGORY_NAME_MAX,
  CATEGORY_TABLE,
  categoryKey,
  COLOR_PATTERN,
  DEFAULT_COLOR,
  fetchCategories,
  GUESTS_CHANGED,
  readableText,
  safeColor,
  SOUVENIR_MAX,
} from './guests/categories';

const GUEST_TABLE = 'nikah_tamu';
const BATCH = 1000;
const URUTAN_MAX = 9999;

// RLS menolak update/delete tanpa error: nol baris berarti tidak ada yang berubah.
const NOTHING_CHANGED =
  'Tidak ada data yang berubah. Muat ulang daftar, atau periksa apakah akun ini masih admin.';

/** Jumlah tamu dan yang sudah datang per kategori ('' = tanpa kategori). */
async function fetchCounts() {
  const counts = new Map();
  for (let from = 0; ; ) {
    const { data, error } = await adminClient
      .from(GUEST_TABLE)
      .select('kategori_id, checkin_at')
      .order('id')
      .range(from, from + BATCH - 1);
    if (error) return { error };
    // Berhenti saat kosong, bukan saat kurang dari BATCH: batas server bisa lebih kecil.
    if (data.length === 0) return { counts };
    for (const row of data) {
      const key = row.kategori_id ?? '';
      const entry = counts.get(key) ?? { total: 0, arrived: 0 };
      entry.total += 1;
      if (row.checkin_at) entry.arrived += 1;
      counts.set(key, entry);
    }
    from += data.length;
  }
}

const describeCount = (entry) => {
  const total = entry?.total ?? 0;
  const arrived = entry?.arrived ?? 0;
  return `${total} tamu · ${arrived} sudah datang`;
};

const explainCategoryError = (error) =>
  error?.code === '23505' ? 'Nama kategori sudah dipakai.' : explainError(error);

function CategoryForm({ initial, categories, busy, submitLabel, onSubmit, onCancel }) {
  const [nama, setNama] = useState(initial.nama);
  const [warna, setWarna] = useState(initial.warna);
  const [souvenir, setSouvenir] = useState(initial.souvenir);
  const [urutan, setUrutan] = useState(String(initial.urutan));
  const [error, setError] = useState('');

  const validate = () => {
    const cleanNama = nama.trim().replace(/\s+/g, ' ');
    if (!cleanNama) return { problem: 'Nama kategori wajib diisi.' };
    if (cleanNama.length > CATEGORY_NAME_MAX) {
      return { problem: `Nama kategori paling banyak ${CATEGORY_NAME_MAX} karakter.` };
    }
    // Pemisah kolom di "Tambah banyak sekaligus".
    if (/[,;\t]/.test(cleanNama)) return { problem: 'Nama kategori tidak boleh memuat koma atau titik koma.' };
    const key = categoryKey(cleanNama);
    if (categories.some((other) => other.id !== initial.id && categoryKey(other.nama) === key)) {
      return { problem: 'Nama kategori sudah dipakai.' };
    }
    const cleanWarna = warna.trim().startsWith('#') ? warna.trim() : `#${warna.trim()}`;
    if (!COLOR_PATTERN.test(cleanWarna)) return { problem: 'Warna harus berupa kode hex, misalnya #7A2E3A.' };
    const cleanSouvenir = souvenir.trim().replace(/\s+/g, ' ');
    if (cleanSouvenir.length > SOUVENIR_MAX) {
      return { problem: `Souvenir paling banyak ${SOUVENIR_MAX} karakter.` };
    }
    const number = Number(urutan.trim() || '0');
    if (!Number.isInteger(number) || Math.abs(number) > URUTAN_MAX) {
      return { problem: `Urutan harus bilangan bulat antara -${URUTAN_MAX} dan ${URUTAN_MAX}.` };
    }
    return {
      values: {
        nama: cleanNama,
        warna: cleanWarna.toUpperCase(),
        souvenir: cleanSouvenir,
        urutan: number,
      },
    };
  };

  const submit = async (event) => {
    event.preventDefault();
    const { problem, values } = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    const failure = await onSubmit(values);
    if (failure) setError(failure);
  };

  const preview = COLOR_PATTERN.test(warna) ? warna : safeColor(initial.warna);

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nama kategori" hint="Misalnya VVIP, VIP, Keluarga.">
          <input
            type="text"
            required
            maxLength={CATEGORY_NAME_MAX}
            value={nama}
            onChange={(event) => setNama(event.target.value)}
            className="admin-input"
            placeholder="VIP"
          />
        </Field>
        <Field label="Souvenir" hint="Ditampilkan ke petugas saat QR dipindai.">
          <input
            type="text"
            maxLength={SOUVENIR_MAX}
            value={souvenir}
            onChange={(event) => setSouvenir(event.target.value)}
            className="admin-input"
            placeholder="Souvenir premium"
          />
        </Field>
        <div>
          <span className="mb-1 block text-sm text-ink">Warna</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={preview}
              onChange={(event) => setWarna(event.target.value.toUpperCase())}
              className="h-[42px] w-14 shrink-0 cursor-pointer rounded-md border border-[#8A8270] bg-white/70 p-1"
              aria-label="Pilih warna kategori"
            />
            <input
              type="text"
              value={warna}
              onChange={(event) => setWarna(event.target.value)}
              className="admin-input font-mono uppercase"
              aria-label="Kode warna hex"
              maxLength={7}
              placeholder="#7A2E3A"
            />
          </div>
        </div>
        <Field label="Urutan" hint="Angka kecil tampil lebih dulu.">
          <input
            type="number"
            step={1}
            min={-URUTAN_MAX}
            max={URUTAN_MAX}
            value={urutan}
            onChange={(event) => setUrutan(event.target.value)}
            className="admin-input"
          />
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span
          className="rounded-full px-3 py-1 text-[11px] font-medium tracking-wide"
          style={{ backgroundColor: preview, color: readableText(preview) }}
        >
          {nama.trim() || 'Contoh'}
        </span>
        <span className="text-xs text-muted">Pratinjau label</span>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="btn">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-outline">
            Batal
          </button>
        )}
      </div>
    </form>
  );
}

export default function CategoriesPanel() {
  const [categories, setCategories] = useState([]);
  const [counts, setCounts] = useState(new Map());
  const [status, setStatus] = useState('loading');
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const requestRef = useRef(0);

  const loadCounts = useCallback(async () => {
    const result = await fetchCounts();
    if (result.error) {
      setNotice({ tone: 'error', text: `Jumlah tamu gagal dimuat. ${explainError(result.error)}` });
      return;
    }
    setCounts(result.counts);
  }, []);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    setNotice(null);
    const [list, tally] = await Promise.all([fetchCategories(), fetchCounts()]);
    if (request !== requestRef.current) return;
    if (list.error) {
      setStatus('error');
      setNotice({ tone: 'error', text: explainError(list.error) });
      return;
    }
    setCategories(list.categories);
    setStatus('ready');
    if (tally.error) {
      setNotice({ tone: 'error', text: `Jumlah tamu gagal dimuat. ${explainError(tally.error)}` });
    } else {
      setCounts(tally.counts);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Tamu ditambah/diubah di tab Tamu: hitung ulang (ditunda agar perubahan beruntun cukup sekali).
  useEffect(() => {
    let timer = null;
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(loadCounts, 800);
    };
    window.addEventListener(GUESTS_CHANGED, refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(GUESTS_CHANGED, refresh);
    };
  }, [loadCounts]);

  const sorted = useMemo(
    () =>
      [...categories].sort(
        (a, b) => a.urutan - b.urutan || a.nama.localeCompare(b.nama, 'id')
      ),
    [categories]
  );

  const totals = useMemo(() => {
    let total = 0;
    let arrived = 0;
    counts.forEach((entry) => {
      total += entry.total;
      arrived += entry.arrived;
    });
    return { total, arrived };
  }, [counts]);

  const known = new Set(categories.map((category) => category.id));
  // Tamu dengan kategori yang tidak dikenal (mis. baru dihapus) ikut dihitung "tanpa kategori".
  const uncategorized = { total: 0, arrived: 0 };
  counts.forEach((entry, key) => {
    if (key === '' || !known.has(key)) {
      uncategorized.total += entry.total;
      uncategorized.arrived += entry.arrived;
    }
  });

  const nextOrder = categories.reduce((max, category) => Math.max(max, category.urutan), 0) + 1;

  const create = async (values) => {
    setBusy(true);
    setNotice(null);
    const { data, error } = await adminClient
      .from(CATEGORY_TABLE)
      .insert(values)
      .select(CATEGORY_COLUMNS);
    setBusy(false);
    if (error) return explainCategoryError(error);
    if (!data.length) return NOTHING_CHANGED;
    setCategories((list) => [...list, data[0]]);
    setFormKey((key) => key + 1);
    setNotice({ tone: 'success', text: `Kategori ${data[0].nama} ditambahkan.` });
    announce(CATEGORIES_CHANGED);
    return '';
  };

  const update = async (category, values) => {
    setBusy(true);
    setNotice(null);
    const { data, error } = await adminClient
      .from(CATEGORY_TABLE)
      .update(values)
      .eq('id', category.id)
      .select(CATEGORY_COLUMNS);
    setBusy(false);
    if (error) return explainCategoryError(error);
    if (!data.length) return NOTHING_CHANGED;
    setCategories((list) => list.map((item) => (item.id === category.id ? data[0] : item)));
    setEditingId(null);
    setNotice({ tone: 'success', text: `Kategori ${data[0].nama} disimpan.` });
    announce(CATEGORIES_CHANGED);
    return '';
  };

  const remove = async (category) => {
    const count = counts.get(category.id)?.total ?? 0;
    const sure = window.confirm(
      `Hapus kategori "${category.nama}"?` +
        (count
          ? ` ${count} tamu di kategori ini akan menjadi "tanpa kategori".`
          : ' Tamu di kategori ini (bila ada) akan menjadi "tanpa kategori".')
    );
    if (!sure) return;
    setBusy(true);
    setNotice(null);
    const { data, error } = await adminClient
      .from(CATEGORY_TABLE)
      .delete()
      .eq('id', category.id)
      .select('id');
    setBusy(false);
    if (error) {
      setNotice({ tone: 'error', text: explainCategoryError(error) });
      return;
    }
    if (!data.length) {
      setNotice({ tone: 'error', text: NOTHING_CHANGED });
      return;
    }
    setCategories((list) => list.filter((item) => item.id !== category.id));
    if (editingId === category.id) setEditingId(null);
    setNotice({ tone: 'success', text: `Kategori ${category.nama} dihapus.` });
    announce(CATEGORIES_CHANGED);
    loadCounts();
  };

  return (
    <div className="space-y-5">
      <Card
        title="Kategori Tamu"
        description="Kategori (VVIP, VIP, Keluarga, …) muncul di layar scan dan layar TV saat QR tamu dipindai, untuk menentukan souvenir yang diberikan."
        actions={
          <button type="button" onClick={load} className="btn-outline">
            Muat ulang
          </button>
        }
      >
        {status === 'loading' && <p className="text-sm text-muted">Memuat kategori…</p>}
        {status === 'error' && <p className="text-sm text-muted">Kategori belum bisa dimuat.</p>}

        {status === 'ready' && (
          <>
            <p className="mb-4 text-sm text-muted">
              {totals.total} tamu, {totals.arrived} sudah datang. Atur kategori tiap tamu di tab Tamu.
            </p>

            {sorted.length === 0 && <p className="text-sm text-muted">Belum ada kategori.</p>}

            <ul className="divide-y divide-line border-y border-line">
              {sorted.map((category) => (
                <li key={category.id} className="py-4">
                  {editingId === category.id ? (
                    <CategoryForm
                      initial={category}
                      categories={categories}
                      busy={busy}
                      submitLabel="Simpan"
                      onSubmit={(values) => update(category, values)}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="h-10 w-10 shrink-0 rounded-full border border-line"
                          style={{ backgroundColor: safeColor(category.warna) }}
                        />
                        <div className="min-w-0">
                          <p className="break-words text-base font-medium text-ink">{category.nama}</p>
                          <p className="break-words text-sm text-muted">
                            {category.souvenir ? `Souvenir: ${category.souvenir}` : 'Souvenir belum diisi'}
                          </p>
                          <p className="text-xs text-muted">
                            {describeCount(counts.get(category.id))} · urutan {category.urutan}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(category.id)}
                          disabled={busy}
                          className="btn-outline px-4"
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(category)}
                          disabled={busy}
                          className="btn-outline border-red-800/40 px-4 text-red-800 hover:border-red-800 hover:bg-red-800"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
              <li className="flex items-center gap-3 py-4">
                <span
                  aria-hidden="true"
                  className="h-10 w-10 shrink-0 rounded-full border border-dashed border-muted/60"
                />
                <div>
                  <p className="text-base text-ink">Tanpa kategori</p>
                  <p className="text-xs text-muted">{describeCount(uncategorized)}</p>
                </div>
              </li>
            </ul>
          </>
        )}
      </Card>

      <Notice tone={notice?.tone}>{notice?.text}</Notice>

      {status === 'ready' && (
        <Card title="Tambah Kategori">
          <CategoryForm
            key={formKey}
            initial={{ id: null, nama: '', warna: DEFAULT_COLOR, souvenir: '', urutan: nextOrder }}
            categories={categories}
            busy={busy}
            submitLabel="Tambah kategori"
            onSubmit={create}
          />
        </Card>
      )}
    </div>
  );
}
