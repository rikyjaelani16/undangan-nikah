import { useEffect, useState } from 'react';
import api from '../lib/backend';
import { DEFAULT_CONTENT, mergeContent } from '../lib/defaultContent';
import { Img, Spinner, useToast } from '../ui';

// Helper untuk update nilai bersarang: path 'couple.bride.name'
function setIn(obj, path, value) {
  const keys = path.split('.');
  const out = structuredClone(obj);
  let cur = out;
  keys.slice(0, -1).forEach((k) => (cur = cur[k]));
  cur[keys.at(-1)] = value;
  return out;
}
const getIn = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);

function Section({ title, desc, children }) {
  return (
    <details open className="card group">
      <summary className="cursor-pointer list-none">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold">{title}</h2>
            {desc && <p className="text-xs text-muted">{desc}</p>}
          </div>
          <span className="text-muted transition group-open:rotate-180">⌄</span>
        </div>
      </summary>
      <div className="mt-4 space-y-3">{children}</div>
    </details>
  );
}

function MediaInput({ value, onChange, accept = 'image/*', kind = 'image' }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const upload = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    try {
      onChange(await api.uploadMedia(f));
      toast('File diunggah');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };
  return (
    <div className="flex items-start gap-2">
      {kind === 'image' && <Img src={value} className="h-12 w-12 shrink-0 rounded object-cover" />}
      <div className="flex-1 space-y-1">
        <input className="input" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="https://… atau unggah file" />
        <label className="inline-block cursor-pointer text-xs text-muted underline">
          {busy ? 'Mengunggah…' : 'Unggah file'}
          <input type="file" accept={accept} className="hidden" onChange={upload} disabled={busy} />
        </label>
      </div>
    </div>
  );
}

function ListEditor({ items, onChange, empty, render, addLabel }) {
  const move = (i, d) => {
    const n = [...items];
    const j = i + d;
    if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <div key={i} className="rounded-lg border border-white/10 bg-black/30 p-3">
          <div className="mb-2 flex justify-end gap-1 text-xs">
            <button type="button" className="btn-ghost btn-sm" onClick={() => move(i, -1)}>
              ↑
            </button>
            <button type="button" className="btn-ghost btn-sm" onClick={() => move(i, 1)}>
              ↓
            </button>
            <button type="button" className="btn-danger btn-sm" onClick={() => onChange(items.filter((_, k) => k !== i))}>
              Hapus
            </button>
          </div>
          {render(it, (v) => onChange(items.map((x, k) => (k === i ? v : x))))}
        </div>
      ))}
      <button type="button" className="btn-ghost btn-sm" onClick={() => onChange([...items, structuredClone(empty)])}>
        + {addLabel}
      </button>
    </div>
  );
}

export default function ContentEditor() {
  const toast = useToast();
  const [c, setC] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.getContent().then((x) => setC(mergeContent(x)));
  }, []);
  useEffect(() => {
    const warn = (e) => dirty && (e.preventDefault(), (e.returnValue = ''));
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (!c) return <Spinner />;

  const update = (path, v) => {
    setC((x) => setIn(x, path, v));
    setDirty(true);
  };
  const F = ({ path, label, area, type = 'text', placeholder, rows = 3 }) => (
    <div>
      <label className="label">{label}</label>
      {area ? (
        <textarea className="input" rows={rows} value={getIn(c, path) ?? ''} onChange={(e) => update(path, e.target.value)} placeholder={placeholder} />
      ) : (
        <input className="input" type={type} value={getIn(c, path) ?? ''} onChange={(e) => update(path, e.target.value)} placeholder={placeholder} />
      )}
    </div>
  );
  // F dipanggil sebagai fungsi (bukan <F/>) agar input tidak kehilangan fokus saat mengetik.
  const f = (props) => F(props);

  const save = async () => {
    setBusy(true);
    try {
      await api.saveContent(c);
      setDirty(false);
      toast('Konten undangan disimpan');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const person = (who, title) => (
    <div className="space-y-3">
      <p className="text-sm font-semibold">{title}</p>
      <div className="grid grid-cols-2 gap-3">
        {f({ path: `couple.${who}.nickname`, label: 'Panggilan' })}
        {f({ path: `couple.${who}.name`, label: 'Nama lengkap' })}
        {f({ path: `couple.${who}.father`, label: 'Nama ayah' })}
        {f({ path: `couple.${who}.mother`, label: 'Nama ibu' })}
      </div>
      {f({ path: `couple.${who}.instagram`, label: 'Instagram (opsional)', placeholder: '@username' })}
      <div>
        <label className="label">Foto</label>
        <MediaInput value={c.couple[who].photo} onChange={(v) => update(`couple.${who}.photo`, v)} />
      </div>
    </div>
  );

  const toggles = [
    ['breaking_news', 'Breaking news'],
    ['events', 'Jadwal acara'],
    ['bride_and_groom', 'Mempelai'],
    ['love_story', 'Love story'],
    ['gallery', 'Galeri'],
    ['rsvp', 'RSVP (hanya link personal)'],
    ['ticket', 'E-ticket QR (hanya link personal)'],
    ['gift', 'Amplop digital'],
    ['wish', 'Ucapan'],
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Konten undangan</h1>
          <p className="text-sm text-muted">Semua teks, foto, jadwal dan tampilan TV bisa diubah di sini tanpa coding.</p>
        </div>
        <a href="/" target="_blank" className="btn-ghost">
          Pratinjau ↗
        </a>
      </div>

      <Section title="Umum">
        {f({ path: 'site_title', label: 'Judul tab browser' })}
        <div className="grid grid-cols-2 gap-3">
          {f({ path: 'wedding_datetime', label: 'Waktu acara (untuk hitung mundur)', type: 'datetime-local' })}
          {f({ path: 'date_label', label: 'Tanggal yang ditampilkan', placeholder: 'Minggu, 20 April 2025' })}
        </div>
        {f({ path: 'intro', label: 'Paragraf pembuka', area: true })}
        <div className="grid grid-cols-[2fr_1fr] gap-3">
          {f({ path: 'quote', label: 'Kutipan / ayat', area: true, rows: 2 })}
          {f({ path: 'quote_source', label: 'Sumber' })}
        </div>
        <div>
          <label className="label">Gambar sampul</label>
          <MediaInput value={c.hero_image} onChange={(v) => update('hero_image', v)} />
        </div>
        <div>
          <label className="label">Video teaser (mp4)</label>
          <MediaInput kind="video" accept="video/*" value={c.video_url} onChange={(v) => update('video_url', v)} />
        </div>
        <div>
          <label className="label">Musik latar (mp3)</label>
          <MediaInput kind="audio" accept="audio/*" value={c.audio_url} onChange={(v) => update('audio_url', v)} />
        </div>
      </Section>

      <Section title="Mempelai">
        <div className="grid gap-6 md:grid-cols-2">
          {person('bride', 'Mempelai wanita')}
          {person('groom', 'Mempelai pria')}
        </div>
      </Section>

      <Section title="Jadwal acara" desc="Akad, resepsi, ngunduh mantu, dll.">
        <ListEditor
          items={c.events}
          addLabel="Tambah acara"
          empty={{ name: 'Resepsi', date: '', start: '', end: '', venue: '', address: '', maps_url: '' }}
          onChange={(v) => update('events', v)}
          render={(ev, set) => (
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <input className="input col-span-2" placeholder="Nama acara" value={ev.name} onChange={(e) => set({ ...ev, name: e.target.value })} />
              <input className="input col-span-2" type="date" value={ev.date} onChange={(e) => set({ ...ev, date: e.target.value })} />
              <input className="input" type="time" value={ev.start} onChange={(e) => set({ ...ev, start: e.target.value })} />
              <input className="input" type="time" value={ev.end} onChange={(e) => set({ ...ev, end: e.target.value })} title="Kosongkan = selesai" />
              <input className="input col-span-2" placeholder="Nama tempat" value={ev.venue} onChange={(e) => set({ ...ev, venue: e.target.value })} />
              <input className="input col-span-2 md:col-span-4" placeholder="Alamat" value={ev.address} onChange={(e) => set({ ...ev, address: e.target.value })} />
              <input className="input col-span-2 md:col-span-4" placeholder="Link Google Maps" value={ev.maps_url} onChange={(e) => set({ ...ev, maps_url: e.target.value })} />
            </div>
          )}
        />
        {f({ path: 'timezone_label', label: 'Zona waktu', placeholder: 'WIB' })}
        {f({ path: 'maps_url', label: 'Link Google Maps utama' })}
        {f({ path: 'maps_embed_url', label: 'Link embed peta (Google Maps > Share > Embed, ambil isi src="…")' })}
      </Section>

      <Section title="Breaking news">
        <div>
          <label className="label">Gambar</label>
          <MediaInput value={c.breaking_news_img} onChange={(v) => update('breaking_news_img', v)} />
        </div>
        {f({ path: 'breaking_news', label: 'Isi (pisahkan paragraf dengan baris kosong)', area: true, rows: 8 })}
      </Section>

      <Section title="Love story">
        <ListEditor
          items={c.love_story}
          addLabel="Tambah episode"
          empty={{ image_url: '', title: '', duration: '', description: '' }}
          onChange={(v) => update('love_story', v)}
          render={(it, set) => (
            <div className="space-y-2">
              <div className="grid grid-cols-[1fr_120px] gap-2">
                <input className="input" placeholder="Judul episode" value={it.title} onChange={(e) => set({ ...it, title: e.target.value })} />
                <input className="input" placeholder="Tahun" value={it.duration || ''} onChange={(e) => set({ ...it, duration: e.target.value })} />
              </div>
              <textarea className="input" rows={2} placeholder="Cerita" value={it.description} onChange={(e) => set({ ...it, description: e.target.value })} />
              <MediaInput value={it.image_url} onChange={(v) => set({ ...it, image_url: v })} />
            </div>
          )}
        />
      </Section>

      <Section title="Galeri">
        <ListEditor items={c.gallery} addLabel="Tambah foto" empty="" onChange={(v) => update('gallery', v)} render={(src, set) => <MediaInput value={src} onChange={set} />} />
      </Section>

      <Section title="Amplop digital">
        <ListEditor
          items={c.gifts}
          addLabel="Tambah rekening / e-wallet"
          empty={{ bank: '', number: '', holder: '' }}
          onChange={(v) => update('gifts', v)}
          render={(g, set) => (
            <div className="grid grid-cols-3 gap-2">
              <input className="input" placeholder="Bank / e-wallet" value={g.bank} onChange={(e) => set({ ...g, bank: e.target.value })} />
              <input className="input" placeholder="Nomor" value={g.number} onChange={(e) => set({ ...g, number: e.target.value })} />
              <input className="input" placeholder="Atas nama" value={g.holder} onChange={(e) => set({ ...g, holder: e.target.value })} />
            </div>
          )}
        />
        {f({ path: 'gift_address', label: 'Alamat kirim kado (opsional)', area: true, rows: 2 })}
      </Section>

      <Section title="Penutup">{f({ path: 'closing', label: 'Kalimat penutup', area: true, rows: 2 })}</Section>

      <Section title="Bagian yang ditampilkan">
        <div className="grid grid-cols-2 gap-2">
          {toggles.map(([k, l]) => (
            <label key={k} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!c.show_menu[k]} onChange={(e) => update(`show_menu.${k}`, e.target.checked)} />
              {l}
            </label>
          ))}
        </div>
      </Section>

      <Section title="Layar TV" desc="Tampilan saat belum ada tamu datang.">
        <div className="grid grid-cols-2 gap-3">
          {f({ path: 'tv.headline', label: 'Judul kecil' })}
          {f({ path: 'tv.subline', label: 'Sub judul' })}
        </div>
        {f({ path: 'tv.idle_text', label: 'Teks bawah' })}
        <div>
          <label className="label">Gambar latar TV</label>
          <MediaInput value={c.tv.background} onChange={(v) => update('tv.background', v)} />
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          {[
            ['show_counter', 'Tampilkan jumlah tamu hadir'],
            ['show_recent', 'Tampilkan nama tamu terbaru'],
            ['chime', 'Bunyi saat tamu datang'],
          ].map(([k, l]) => (
            <label key={k} className="flex items-center gap-2">
              <input type="checkbox" checked={c.tv[k] !== false} onChange={(e) => update(`tv.${k}`, e.target.checked)} />
              {l}
            </label>
          ))}
        </div>
      </Section>

      <div className="flex justify-between">
        <button
          className="text-xs text-muted underline"
          onClick={() => {
            if (window.confirm('Kembalikan semua konten ke bawaan?')) {
              setC(structuredClone(DEFAULT_CONTENT));
              setDirty(true);
            }
          }}
        >
          Kembalikan ke bawaan
        </button>
      </div>

      <div className="fixed inset-x-0 bottom-16 z-20 flex justify-center px-4 md:bottom-6 md:left-60">
        <button className={`btn-primary px-8 shadow-2xl ${dirty ? '' : 'opacity-70'}`} onClick={save} disabled={busy}>
          {busy ? 'Menyimpan…' : dirty ? '💾 Simpan perubahan' : '✓ Tersimpan'}
        </button>
      </div>
    </div>
  );
}
