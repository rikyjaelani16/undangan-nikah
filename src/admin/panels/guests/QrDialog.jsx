import { useEffect, useId, useRef, useState } from 'react';
import { Notice } from '../../ui';
import CategoryChip from './CategoryChip';
import { composeQrCard, downloadBlob, qrDataUrl, qrFileName } from './qr';

/**
 * Dialog QR satu tamu. Memakai <dialog> bawaan browser (showModal): fokus terkunci di dalam
 * dialog, latar tidak bisa diklik, dan Esc menutup.
 */
export default function QrDialog({ guest, category, link, title, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const headingId = useId();
  const [image, setImage] = useState({ link: '', src: '', error: '' });
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
      // Fokus kembali ke tombol "QR" yang membuka dialog.
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    qrDataUrl(link).then(
      (src) => !cancelled && setImage({ link, src, error: '' }),
      () => !cancelled && setImage({ link, src: '', error: 'QR gagal dibuat.' })
    );
    return () => {
      cancelled = true;
    };
  }, [link]);

  const ready = image.link === link;

  const download = async () => {
    setSaving(true);
    setError('');
    try {
      const blob = await composeQrCard({
        link,
        nama: guest.nama,
        instansi: guest.instansi,
        category,
        kode: guest.kode,
        title,
      });
      downloadBlob(blob, qrFileName(guest.nama, guest.kode));
    } catch (failure) {
      setError(failure?.message || 'Gambar gagal dibuat.');
    }
    setSaving(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      window.prompt('Salin link berikut:', link);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      onClose={() => {
        // Esc menutup <dialog> secara bawaan; samakan state. Pemeriksaan `open` mengabaikan
        // event close dari pembersihan efek (StrictMode membuka dialog lagi sesudahnya).
        if (!dialogRef.current?.open) onClose();
      }}
      onClick={(event) => {
        // Klik di luar kotak (pada latar gelap) menutup dialog.
        if (event.target === dialogRef.current) onClose();
      }}
      className="w-[calc(100%-2rem)] max-w-sm border border-line bg-paper p-0 text-ink backdrop:bg-ink/60"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 id={headingId} className="text-2xl font-medium leading-tight">
            QR Tamu
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="btn-outline min-h-[36px] px-4"
            aria-label="Tutup dialog QR"
          >
            Tutup
          </button>
        </div>

        <div className="mx-auto mt-4 aspect-square w-full max-w-[280px] border border-line bg-white">
          {ready && image.src ? (
            <img
              src={image.src}
              alt={`Kode QR untuk ${guest.nama}`}
              className="h-full w-full [image-rendering:pixelated]"
            />
          ) : (
            <p className="flex h-full items-center justify-center p-4 text-center text-sm text-muted">
              {ready ? image.error : 'Membuat QR…'}
            </p>
          )}
        </div>

        <div className="mt-4 space-y-1 text-center">
          <p className="break-words font-display text-2xl font-medium leading-snug">{guest.nama}</p>
          {guest.instansi && <p className="break-words text-sm text-muted">{guest.instansi}</p>}
          <div className="pt-1">
            <CategoryChip category={category} emptyLabel="Tanpa kategori" />
          </div>
          <p className="pt-1 font-mono text-lg font-semibold tracking-[0.2em]">{guest.kode}</p>
        </div>

        <p className="mt-3 text-center text-xs text-muted">
          QR berisi link undangan pribadi tamu. Tamu juga bisa melihat QR ini di undangannya.
        </p>

        {error && (
          <div className="mt-3">
            <Notice tone="error">{error}</Notice>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={download} disabled={saving || !ready || !image.src} className="btn px-4">
            {saving ? 'Menyiapkan…' : 'Unduh PNG'}
          </button>
          <button type="button" onClick={copy} className="btn-outline px-4">
            {copied ? 'Tersalin' : 'Salin link'}
          </button>
        </div>
      </div>
    </dialog>
  );
}
