import { useCallback, useEffect, useState } from 'react';
import { BLEED_MM, canvasToJpeg, posterInfo, POSTER_SIZES, renderPoster, safeFileName } from '../../booth/frames';
import { jpegToPdf } from '../../booth/pdf';
import { BOOTH_THEMES, coupleOf, themeKeyOf } from '../../booth/themes';
import {
  BOOTH_BUCKET,
  BOOTH_TABLE,
  newAccessKey,
  photoPath,
  photoUrl,
  PHOTO_TABLE,
  thumbUrl,
} from '../../booth/upload';
import useRemoteContent from '../../hooks/useRemoteContent';
import adminClient from '../adminClient';
import { explainError } from '../errors';
import { Card, Field, Notice } from '../ui';
import { downloadBlob } from './guests/qr';

const BATCH = 1000;
const PREVIEW_WIDTH = 600;
const timeFormat = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const mmFormat = (mm) => `${(mm / 10).toLocaleString('id-ID', { maximumFractionDigits: 1 })} cm`;

/** Link di QR poster: halaman booth + kode akses (+ tema bila berbeda dari undangan). */
const boothLink = (kunci, key, content) => {
  const url = new URL('/booth', window.location.origin);
  url.searchParams.set('k', kunci);
  if (content && key !== themeKeyOf(content.tema)) url.searchParams.set('tema', key);
  return url.toString();
};

async function fetchBlob(url) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Foto gagal diunduh (${response.status}).`);
  return response.blob();
}

const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

/** Pengaturan akses: kode di QR dan saklar aktif. */
function useBoothSettings() {
  const [settings, setSettings] = useState({ status: 'loading', kunci: '', aktif: false, error: '' });

  useEffect(() => {
    let cancelled = false;
    adminClient
      .from(BOOTH_TABLE)
      .select('kunci, aktif')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) setSettings({ status: 'error', kunci: '', aktif: false, error: explainError(error) || explainError({ code: '42P01' }) });
        else setSettings({ status: 'ready', kunci: data.kunci, aktif: data.aktif, error: '' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = async (changes) => {
    const { data, error } = await adminClient
      .from(BOOTH_TABLE)
      .update({ ...changes, updated_at: new Date().toISOString() })
      .eq('id', 1)
      .select('kunci, aktif');
    if (error) return explainError(error);
    if (!data?.length) return 'Pengaturan tidak berubah. Periksa apakah akun ini masih admin.';
    setSettings({ status: 'ready', kunci: data[0].kunci, aktif: data[0].aktif, error: '' });
    return '';
  };

  return [settings, update];
}

function AccessCard({ settings, update }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const run = async (changes, success) => {
    setBusy(true);
    const error = await update(changes);
    setBusy(false);
    setNotice(error ? { tone: 'error', text: error } : { tone: 'success', text: success });
  };

  const rotate = () => {
    if (
      !window.confirm(
        'Ganti kode akses? QR di poster yang sudah dicetak TIDAK akan berlaku lagi, jadi poster harus diunduh dan dicetak ulang.'
      )
    ) {
      return;
    }
    run({ kunci: newAccessKey() }, 'Kode akses diganti. Unduh dan cetak ulang posternya.');
  };

  return (
    <Card
      title="Akses Photo Booth"
      description="Halaman booth hanya bisa dibuka lewat QR di poster. QR berisi kode akses; tanpa kode itu halaman terkunci dan unggahan ditolak database."
    >
      {settings.status === 'loading' && <p className="text-sm text-muted">Memuat…</p>}
      {settings.status === 'error' && <Notice tone="error">{settings.error}</Notice>}
      {settings.status === 'ready' && (
        <div className="space-y-4">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 h-5 w-5 accent-olive"
              checked={settings.aktif}
              disabled={busy}
              onChange={(event) =>
                run(
                  { aktif: event.target.checked },
                  event.target.checked ? 'Booth dibuka: tamu bisa berfoto lewat QR.' : 'Booth ditutup: QR tidak bisa dipakai sampai dibuka lagi.'
                )
              }
            />
            <span>
              <span className="block text-sm text-ink">Booth aktif</span>
              <span className="block text-xs text-muted">
                Matikan setelah acara selesai agar tidak ada foto baru masuk. Poster tetap berlaku saat diaktifkan lagi.
              </span>
            </span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-ink">
              Kode akses: <span className="font-mono font-semibold tracking-wider">{settings.kunci}</span>
            </p>
            <button type="button" className="btn-outline min-h-[36px] px-4 text-sm" disabled={busy} onClick={rotate}>
              Ganti kode
            </button>
          </div>
          {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
        </div>
      )}
    </Card>
  );
}

function PosterCard({ content, kunci }) {
  const [key, setKey] = useState('');
  const [sizeKey, setSizeKey] = useState('a4');
  const [bleed, setBleed] = useState(true);
  const [preview, setPreview] = useState({ id: '', url: '', error: '' });
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState(null);
  const themeKey = key || themeKeyOf(content?.tema);
  const link = kunci ? boothLink(kunci, themeKey, content) : '';
  const info = posterInfo(sizeKey, bleed);
  const couple = coupleOf(content);
  const previewId = `${themeKey}|${sizeKey}|${bleed}|${link}`;
  const ready = preview.id === previewId && preview.url;
  const baseName = safeFileName('Desain-Booth', ...couple, sizeKey.toUpperCase(), bleed ? `bleed${info.bleedMm}mm` : '');

  useEffect(() => {
    if (!content || !link) return undefined;
    let cancelled = false;
    renderPoster(themeKey, content, link, { size: sizeKey, bleed, previewWidth: PREVIEW_WIDTH }).then(
      (canvas) => {
        if (!cancelled) setPreview({ id: previewId, url: canvas.toDataURL('image/jpeg', 0.85), error: '' });
      },
      (failure) => !cancelled && setPreview({ id: previewId, url: '', error: failure?.message || 'Desain gagal dibuat.' })
    );
    return () => {
      cancelled = true;
    };
  }, [content, themeKey, sizeKey, bleed, link, previewId]);

  const chooseSize = (value) => {
    setSizeKey(value);
    // Banner biasanya dicetak tanpa bleed; kertas A dengan bleed untuk dipotong.
    setBleed(!POSTER_SIZES[value].banner);
  };

  const download = async (format) => {
    setBusy(format);
    setNotice(null);
    try {
      const canvas = await renderPoster(themeKey, content, link, { size: sizeKey, bleed });
      const jpeg = await canvasToJpeg(canvas, 0.95);
      const pixel = { w: canvas.width, h: canvas.height };
      // Lepas memori canvas besar.
      canvas.width = 0;
      canvas.height = 0;
      if (format === 'pdf') {
        const pdf = await jpegToPdf(jpeg, {
          pixel,
          mediaMm: info.mediaMm,
          bleedMm: info.bleedMm,
          title: `Desain Booth ${couple.join(' & ')}`,
        });
        downloadBlob(pdf, `${baseName}.pdf`);
      } else {
        downloadBlob(jpeg, `${baseName}.jpg`);
      }
    } catch {
      setNotice({ tone: 'error', text: 'Berkas gagal dibuat. Tutup tab lain yang berat lalu coba lagi.' });
    }
    setBusy('');
  };

  const print = async () => {
    // Jendela dibuka langsung saat tombol diklik agar tidak diblokir browser.
    const win = window.open('', '_blank');
    if (!win) {
      setNotice({ tone: 'error', text: 'Jendela cetak diblokir browser. Izinkan pop-up untuk halaman admin ini.' });
      return;
    }
    win.document.write('<p style="font-family:system-ui,sans-serif;padding:2rem">Menyiapkan desain…</p>');
    setBusy('print');
    try {
      // Printer rumah tidak bisa mencetak sampai tepi: tanpa bleed.
      const canvas = await renderPoster(themeKey, content, link, { size: sizeKey, bleed: false });
      const src = await blobToDataUrl(await canvasToJpeg(canvas, 0.95));
      canvas.width = 0;
      canvas.height = 0;
      if (win.closed) return;
      const { w, h } = info.size;
      win.document.open();
      win.document.write(`<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><title>Desain Booth</title>
<style>
  @page { size: ${w}mm ${h}mm; margin: 0; }
  html, body { margin: 0; background: #888; }
  img { display: block; width: ${w}mm; height: ${h}mm; margin: 0 auto; background: #fff; }
  @media print { html, body { background: none; } }
</style></head>
<body><img src="${src}" alt="Desain booth"></body></html>`);
      win.document.close();
      const image = win.document.images[0];
      if (!image.complete) await new Promise((resolve) => image.addEventListener('load', resolve, { once: true }));
      win.focus();
      win.print();
    } catch {
      setNotice({ tone: 'error', text: 'Desain gagal disiapkan untuk dicetak.' });
    } finally {
      setBusy('');
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setNotice({ tone: 'success', text: 'Link halaman booth tersalin.' });
    } catch {
      window.prompt('Salin link berikut:', link);
    }
  };

  const local = /^(localhost|127\.|192\.168\.|10\.)/.test(window.location.hostname);

  return (
    <Card
      title="Desain Booth untuk Dicetak"
      description="Poster berisi QR ke halaman foto booth. Unduh PDF untuk dikirim ke percetakan, atau cetak sendiri di printer rumah."
    >
      {!kunci ? (
        <Notice tone="info">Desain muncul setelah pengaturan akses di atas termuat.</Notice>
      ) : (
        <div className="grid gap-6 sm:grid-cols-[minmax(0,220px)_1fr]">
          <div className="mx-auto w-full max-w-[220px]">
            <div
              className="w-full border border-line bg-white shadow-sm"
              style={{ aspectRatio: `${info.mediaMm.w} / ${info.mediaMm.h}` }}
            >
              {ready ? (
                <img src={preview.url} alt="Pratinjau desain booth" className="h-full w-full" />
              ) : (
                <p className="flex h-full items-center justify-center p-4 text-center text-sm text-muted">
                  {preview.id === previewId && preview.error ? preview.error : 'Membuat desain…'}
                </p>
              )}
            </div>
            {bleed && (
              <p className="mt-2 text-center text-[11px] text-muted">Tepi {info.bleedMm} mm di tiap sisi akan terpotong.</p>
            )}
          </div>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Desain" hint="Bawaan mengikuti undangan. Bingkai foto tamu ikut desain ini.">
                <select value={themeKey} onChange={(event) => setKey(event.target.value)} className="admin-input">
                  {Object.entries(BOOTH_THEMES).map(([value, theme]) => (
                    <option key={value} value={value}>
                      {theme.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Ukuran cetak">
                <select value={sizeKey} onChange={(event) => chooseSize(event.target.value)} className="admin-input">
                  {Object.entries(POSTER_SIZES).map(([value, size]) => (
                    <option key={value} value={value}>
                      {size.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 h-5 w-5 accent-olive"
                checked={bleed}
                onChange={(event) => setBleed(event.target.checked)}
              />
              <span>
                <span className="block text-sm text-ink">Tambah bleed {BLEED_MM} mm</span>
                <span className="block text-xs text-muted">
                  Sisa potong untuk percetakan, supaya tidak ada garis putih di tepi. Untuk printer rumah tidak perlu.
                </span>
              </span>
            </label>

            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn" disabled={!ready || Boolean(busy)} onClick={() => download('pdf')}>
                {busy === 'pdf' ? 'Membuat PDF…' : 'Unduh PDF (percetakan)'}
              </button>
              <button type="button" className="btn-outline" disabled={!ready || Boolean(busy)} onClick={() => download('jpg')}>
                {busy === 'jpg' ? 'Membuat JPG…' : 'Unduh JPG'}
              </button>
              {info.size.home && (
                <button type="button" className="btn-outline" disabled={!ready || Boolean(busy)} onClick={print}>
                  {busy === 'print' ? 'Menyiapkan…' : 'Cetak di printer sendiri'}
                </button>
              )}
            </div>

            <div className="border border-line bg-sand/40 px-4 py-3 text-xs leading-relaxed text-ink">
              <p className="font-medium">Untuk percetakan</p>
              <p className="mt-1 text-muted">
                Ukuran berkas {mmFormat(info.mediaMm.w)} × {mmFormat(info.mediaMm.h)} ({info.px.w} × {info.px.h} px,{' '}
                {info.size.dpi} dpi)
                {bleed
                  ? `, sudah termasuk bleed ${info.bleedMm} mm. Minta dipotong jadi ${mmFormat(info.size.w)} × ${mmFormat(info.size.h)}.`
                  : '. Cetak sesuai ukuran, tanpa potong.'}{' '}
                Warna RGB; hasil cetak bisa sedikit berbeda dari layar. Scan QR di layar dulu sebelum mencetak.
              </p>
            </div>

            <div>
              <p className="text-sm text-ink">Link di dalam QR</p>
              <p className="mt-1 break-all font-mono text-xs text-muted">{link}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <a href={link} target="_blank" rel="noreferrer" className="btn-outline min-h-[36px] px-4 text-sm">
                  Coba halaman booth
                </a>
                <button type="button" className="btn-outline min-h-[36px] px-4 text-sm" onClick={copy}>
                  Salin link
                </button>
              </div>
            </div>

            {local && (
              <Notice tone="error">
                Halaman admin ini dibuka dari {window.location.hostname}, jadi QR mengarah ke alamat lokal. Unduh poster
                untuk dicetak dari situs yang sudah online.
              </Notice>
            )}
            {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
          </div>
        </div>
      )}
    </Card>
  );
}

async function fetchPhotos() {
  const rows = [];
  for (let from = 0; ; ) {
    const { data, error } = await adminClient
      .from(PHOTO_TABLE)
      .select('id, nama, folder, jumlah, created_at')
      .order('created_at', { ascending: false })
      .range(from, from + BATCH - 1);
    if (error) return { error };
    if (data.length === 0) return { rows };
    rows.push(...data);
    from += data.length;
  }
}

function AlbumCard({ content }) {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [progress, setProgress] = useState('');
  const [deleting, setDeleting] = useState('');
  const couple = coupleOf(content);

  const load = useCallback(async () => {
    setLoading(true);
    const { rows, error } = await fetchPhotos();
    setLoading(false);
    if (error) setNotice({ tone: 'error', text: explainError(error) });
    else setPhotos(rows);
  }, []);

  useEffect(() => {
    load();
    // Foto baru muncul tanpa muat ulang.
    const channel = adminClient
      .channel('nikah-foto-admin')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: PHOTO_TABLE }, ({ new: row }) =>
        setPhotos((list) => (list.some((item) => item.id === row.id) ? list : [row, ...list]))
      )
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: PHOTO_TABLE }, ({ old }) =>
        setPhotos((list) => list.filter((item) => item.id !== old?.id))
      )
      .subscribe();
    return () => {
      adminClient.removeChannel(channel);
    };
  }, [load]);

  // Urutan nomor berkas: foto terlama = 001.
  const oldestFirst = [...photos].reverse();
  const nameOf = (photo) =>
    `${String(oldestFirst.findIndex((item) => item.id === photo.id) + 1).padStart(3, '0')}-${safeFileName(photo.nama || 'tamu')}.jpg`;

  const downloadOne = async (photo) => {
    try {
      downloadBlob(await fetchBlob(photoUrl(photo)), nameOf(photo));
    } catch (failure) {
      setNotice({ tone: 'error', text: failure.message });
    }
  };

  const downloadAll = async () => {
    if (!oldestFirst.length) return;
    setNotice(null);
    try {
      const { zipSync } = await import('fflate');
      const files = {};
      let failed = 0;
      for (let index = 0; index < oldestFirst.length; index += 1) {
        setProgress(`Mengunduh ${index + 1}/${oldestFirst.length}…`);
        try {
          const blob = await fetchBlob(photoUrl(oldestFirst[index]));
          // JPEG sudah terkompresi; level 0 hanya membungkus, jauh lebih cepat.
          files[nameOf(oldestFirst[index])] = [new Uint8Array(await blob.arrayBuffer()), { level: 0 }];
        } catch {
          failed += 1;
        }
      }
      setProgress('Membuat ZIP…');
      const zipped = zipSync(files);
      downloadBlob(new Blob([zipped], { type: 'application/zip' }), `${safeFileName('Album-Foto-Booth', ...couple)}.zip`);
      setNotice(
        failed
          ? { tone: 'error', text: `${failed} foto gagal diunduh dan tidak ikut di ZIP. Coba lagi nanti.` }
          : { tone: 'success', text: `${oldestFirst.length} foto diunduh dalam satu ZIP.` }
      );
    } catch {
      setNotice({ tone: 'error', text: 'ZIP gagal dibuat. Coba unduh foto satu per satu.' });
    }
    setProgress('');
  };

  const remove = async (photo) => {
    if (!window.confirm(`Hapus foto${photo.nama ? ` dari ${photo.nama}` : ''}? Foto tidak bisa dikembalikan.`)) return;
    setDeleting(photo.id);
    const base = photoPath(photo);
    const { error: storageError } = await adminClient.storage.from(BOOTH_BUCKET).remove([`${base}.jpg`, `${base}-t.jpg`]);
    const { data, error } = storageError
      ? { data: null, error: storageError }
      : await adminClient.from(PHOTO_TABLE).delete().eq('id', photo.id).select('id');
    setDeleting('');
    if (error) setNotice({ tone: 'error', text: explainError(error) });
    else if (!data?.length) setNotice({ tone: 'error', text: 'Foto tidak terhapus. Periksa apakah akun ini masih admin.' });
    else {
      setPhotos((list) => list.filter((item) => item.id !== photo.id));
      setNotice({ tone: 'success', text: 'Foto dihapus.' });
    }
  };

  return (
    <Card
      title="Album Foto Booth"
      description={loading ? 'Memuat…' : `${photos.length} foto dari tamu. Foto baru muncul otomatis.`}
      actions={
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-outline" onClick={load} disabled={loading}>
            Muat ulang
          </button>
          <button type="button" className="btn" onClick={downloadAll} disabled={!photos.length || Boolean(progress)}>
            {progress || 'Unduh Semua (ZIP)'}
          </button>
        </div>
      }
    >
      {notice && (
        <div className="mb-4">
          <Notice tone={notice.tone}>{notice.text}</Notice>
        </div>
      )}
      {!loading && photos.length === 0 && (
        <p className="border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
          Belum ada foto. Foto tamu dari halaman booth akan tampil di sini.
        </p>
      )}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {photos.map((photo) => (
          <li key={photo.id} className="border border-line bg-white">
            <a href={photoUrl(photo)} target="_blank" rel="noreferrer" className="block aspect-[2/3] bg-sand">
              <img
                src={thumbUrl(photo)}
                alt={`Foto booth${photo.nama ? ` dari ${photo.nama}` : ''}`}
                loading="lazy"
                className="h-full w-full object-cover"
                onError={(event) => {
                  // Gambar kecil tidak ada: pakai foto aslinya.
                  if (!event.currentTarget.dataset.full) {
                    event.currentTarget.dataset.full = '1';
                    event.currentTarget.src = photoUrl(photo);
                  }
                }}
              />
            </a>
            <div className="space-y-2 p-2">
              <div>
                <p className="truncate text-sm text-ink">{photo.nama || 'Tamu'}</p>
                <p className="text-xs text-muted">
                  {timeFormat.format(new Date(photo.created_at))} · {photo.jumlah === 2 ? '2 foto' : '1 foto'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-1">
                <button type="button" className="btn-outline min-h-[36px] px-2 text-xs" onClick={() => downloadOne(photo)}>
                  Unduh
                </button>
                <button
                  type="button"
                  className="btn-outline min-h-[36px] px-2 text-xs text-red-800"
                  disabled={deleting === photo.id}
                  onClick={() => remove(photo)}
                >
                  {deleting === photo.id ? '…' : 'Hapus'}
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function BoothPanel() {
  const content = useRemoteContent();
  const [settings, update] = useBoothSettings();
  return (
    <div className="space-y-6">
      <AccessCard settings={settings} update={update} />
      <PosterCard content={content} kunci={settings.status === 'ready' ? settings.kunci : ''} />
      <AlbumCard content={content} />
    </div>
  );
}
