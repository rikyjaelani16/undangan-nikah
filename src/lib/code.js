const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function makeCode(len = 7) {
  const arr = new Uint32Array(len);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => ALPHABET[n % ALPHABET.length]).join('');
}

/** Ambil kode undangan dari isi QR (URL .../c/KODE, .../i/KODE, ?code=KODE, atau kode mentah). */
export function extractCode(raw) {
  const s = String(raw || '').trim();
  const m = s.match(/\/(?:c|i)\/([A-Za-z0-9_-]{4,32})/) || s.match(/[?&](?:code|c)=([A-Za-z0-9_-]{4,32})/);
  if (m) return m[1].toUpperCase();
  if (/^[A-Za-z0-9_-]{4,32}$/.test(s)) return s.toUpperCase();
  return '';
}

export function siteOrigin() {
  const env = import.meta.env?.VITE_PUBLIC_SITE_URL;
  return (env || window.location.origin).replace(/\/$/, '');
}

export const inviteUrl = (code) => `${siteOrigin()}/i/${code}`;
export const checkinUrl = (code) => `${siteOrigin()}/c/${code}`;
