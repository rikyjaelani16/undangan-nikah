// Kode QR tamu: 8 huruf/angka tanpa karakter yang mirip (lihat nikah_kode_baru di SQL).
export const CODE_PATTERN = /^[A-HJ-NP-Z2-9]{8}$/;

export const normalizeCode = (value) => String(value ?? '').trim().toUpperCase();

export const isValidCode = (value) => CODE_PATTERN.test(normalizeCode(value));

/**
 * Isi QR bisa berupa kode saja ("ABCD2345") atau link undangan (".../?to=Nama&k=ABCD2345").
 * Mengembalikan kode yang valid, atau '' bila tidak dikenali.
 */
export function extractCode(text) {
  const raw = String(text ?? '').trim();
  if (isValidCode(raw)) return normalizeCode(raw);
  try {
    const fromUrl = new URL(raw).searchParams.get('k');
    if (isValidCode(fromUrl)) return normalizeCode(fromUrl);
  } catch {
    // Bukan URL.
  }
  return '';
}

/** Link undangan pribadi: nama tamu di sampul, kode untuk QR check-in. */
export function guestLink(site, nama, kode) {
  const params = new URLSearchParams();
  if (nama) params.set('to', nama);
  if (kode) params.set('k', kode);
  return `${site}/?${params.toString().replace(/%20/g, '+')}`;
}

/** Kode dari ?k= di alamat halaman undangan, atau '' bila tidak ada/tidak valid. */
export function codeFromLocation() {
  const value = new URLSearchParams(window.location.search).get('k');
  return isValidCode(value) ? normalizeCode(value) : '';
}
