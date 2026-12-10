import { useEffect, useState } from 'react';
import api from '../lib/backend';
import { Modal, Spinner, useToast } from '../ui';
import WelcomeCard, { STYLES } from '../tv/WelcomeCard';

const EMPTY = {
  name: '',
  slug: '',
  color: '#E50914',
  badge: '',
  style: 'classic',
  welcome_title: 'Selamat Datang',
  welcome_message: '',
  show_on_tv: true,
  tv_duration: 7,
  sort: 10,
};
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function CategoryForm({ initial, onSave, onClose, onDelete }) {
  const [c, setC] = useState(initial);
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setC((x) => ({ ...x, [k]: v }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSave({ ...c, slug: c.slug || slugify(c.name), tv_duration: Number(c.tv_duration) || 6, sort: Number(c.sort) || 0 });
      onClose();
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
      <div className="space-y-3">
        <div className="grid grid-cols-[1fr_80px] gap-3">
          <div>
            <label className="label">Nama kategori *</label>
            <input className="input" value={c.name} required onChange={(e) => setC({ ...c, name: e.target.value, slug: c.id ? c.slug : slugify(e.target.value) })} />
          </div>
          <div>
            <label className="label">Warna</label>
            <input type="color" className="h-[38px] w-full cursor-pointer rounded-md bg-transparent" value={c.color} onChange={(e) => set('color', e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Label badge di TV</label>
            <input className="input" value={c.badge || ''} onChange={(e) => set('badge', e.target.value)} placeholder="VIP GUEST" />
          </div>
          <div>
            <label className="label">Kode filter TV</label>
            <input className="input font-mono" value={c.slug} onChange={(e) => set('slug', slugify(e.target.value))} required />
          </div>
        </div>
        <div>
          <label className="label">Gaya tampilan TV</label>
          <select className="input" value={c.style} onChange={(e) => set('style', e.target.value)}>
            {Object.entries(STYLES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Judul sambutan</label>
          <input className="input" value={c.welcome_title || ''} onChange={(e) => set('welcome_title', e.target.value)} />
        </div>
        <div>
          <label className="label">Pesan sambutan</label>
          <textarea className="input" rows={2} value={c.welcome_message || ''} onChange={(e) => set('welcome_message', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Durasi di TV (detik)</label>
            <input className="input" type="number" min={2} max={60} value={c.tv_duration} onChange={(e) => set('tv_duration', e.target.value)} />
          </div>
          <div>
            <label className="label">Urutan</label>
            <input className="input" type="number" value={c.sort} onChange={(e) => set('sort', e.target.value)} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={c.show_on_tv} onChange={(e) => set('show_on_tv', e.target.checked)} />
          Tampilkan tamu kategori ini di layar TV
        </label>
      </div>
      <div className="space-y-3">
        <p className="label">Pratinjau layar TV</p>
        <div className="aspect-video">
          <WelcomeCard preview guest={{ name: 'Nama Tamu', greeting: 'Bapak', organization: 'PT Contoh' }} pax={2} category={c} />
        </div>
        <p className="text-xs text-muted">
          TV khusus kategori ini: <code className="rounded bg-white/10 px-1">/tv?cat={c.slug || 'kode'}</code>
        </p>
      </div>
      <div className="flex gap-2 md:col-span-2">
        {c.id && (
          <button type="button" className="btn-danger" onClick={() => onDelete(c)}>
            Hapus
          </button>
        )}
        <div className="flex-1" />
        <button type="button" className="btn-ghost" onClick={onClose}>
          Batal
        </button>
        <button className="btn-primary" disabled={busy}>
          Simpan
        </button>
      </div>
    </form>
  );
}

export default function Categories() {
  const toast = useToast();
  const [cats, setCats] = useState(null);
  const [counts, setCounts] = useState({});
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const [c, g] = await Promise.all([api.listCategories(), api.listGuests()]);
    setCats(c);
    setCounts(g.reduce((m, x) => ({ ...m, [x.category_id]: (m[x.category_id] || 0) + 1 }), {}));
  };
  useEffect(() => {
    load();
  }, []);

  const save = async (c) => {
    try {
      await api.upsertCategory(c);
      toast('Kategori disimpan');
      load();
    } catch (e) {
      toast(e.message, 'error');
      throw e;
    }
  };
  const remove = async (c) => {
    if (!window.confirm(`Hapus kategori ${c.name}? Tamu di dalamnya menjadi tanpa kategori.`)) return;
    await api.deleteCategory(c.id);
    setEditing(null);
    toast('Kategori dihapus');
    load();
  };

  if (!cats) return <Spinner />;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Kategori tamu</h1>
          <p className="text-sm text-muted">Atur kriteria tamu (VIP, keluarga, dll) dan bagaimana mereka disambut di layar TV.</p>
        </div>
        <button className="btn-primary" onClick={() => setEditing(EMPTY)}>
          + Kategori baru
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cats.map((c) => (
          <button key={c.id} onClick={() => setEditing(c)} className="card text-left transition hover:border-white/30">
            <div className="aspect-video overflow-hidden rounded-lg">
              <WelcomeCard preview guest={{ name: 'Nama Tamu', greeting: '' }} pax={0} category={c} />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="font-semibold">
                <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                {c.name}
              </p>
              <span className="text-xs text-muted">{counts[c.id] || 0} tamu</span>
            </div>
            <p className="mt-1 text-xs text-muted">
              {c.show_on_tv ? `Tampil di TV ${c.tv_duration} dtk` : 'Tidak tampil di TV'} · filter: <code>/tv?cat={c.slug}</code>
            </p>
          </button>
        ))}
      </div>
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit kategori' : 'Kategori baru'} wide>
        {editing && <CategoryForm initial={editing} onSave={save} onClose={() => setEditing(null)} onDelete={remove} />}
      </Modal>
    </div>
  );
}
