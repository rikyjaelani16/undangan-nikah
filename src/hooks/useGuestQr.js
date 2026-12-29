import { useEffect, useState } from 'react';
import { codeFromLocation, guestLink } from '../lib/guestCode';

// Kode dari link undangan pribadi (?k=KODE). Tanpa kode, bagian QR tidak tampil.
const code = codeFromLocation();
const name = (new URLSearchParams(window.location.search).get('to') || '').trim().slice(0, 60);

/**
 * QR check-in tamu untuk ditampilkan di undangan.
 * Mengembalikan null bila link tidak memuat kode; `src` kosong selama QR dibuat.
 */
export default function useGuestQr() {
  const [src, setSrc] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!code) return undefined;
    let cancelled = false;
    // Generator QR diunduh terpisah, hanya untuk tamu yang punya kode.
    import('qrcode')
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(guestLink(window.location.origin, name, code), {
          width: 560,
          margin: 2,
          errorCorrectionLevel: 'M',
          color: { dark: '#1F1A17', light: '#FFFFFF' },
        })
      )
      .then((url) => !cancelled && setSrc(url))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  if (!code) return null;
  return {
    code,
    name,
    src,
    failed,
    fileName: `QR-${(name || 'undangan').replace(/[^\w-]+/g, '-')}-${code}.png`,
  };
}
