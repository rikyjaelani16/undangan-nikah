import { formatLongDate } from '../../lib/date';

/** "08:00" -> "08.00" (gaya penulisan jam Indonesia). */
export const dotTime = (time = '') => String(time).replace(':', '.');

/** "08.00 - 10.00 WIB", "08.00 WIB - Selesai", atau "" bila jam kosong. */
export const timeRange = ({ mulai, selesai } = {}, zone = '') => {
  if (!mulai) return '';
  return selesai
    ? `${dotTime(mulai)} - ${dotTime(selesai)} ${zone}`.trim()
    : `${dotTime(mulai)} ${zone} - Selesai`.replace(/\s+/g, ' ');
};

/** "Minggu, 20 April 2025 · 08.00 WIB" untuk label tanggal sampul. */
export const headlineDate = (data) => {
  const event = data.acara?.[0];
  const date = event?.tanggal || data.tanggal;
  if (!date) return '';
  const time = event?.mulai ? ` · ${dotTime(event.mulai)} ${data.zona_waktu?.label || ''}`.trimEnd() : '';
  return `${formatLongDate(date)}${time}`;
};

export const coupleOf = (data) =>
  [data.mempelai?.wanita?.panggilan, data.mempelai?.pria?.panggilan].filter(Boolean);

/** Menerima "nama", "@nama", atau URL profil lengkap. */
export const instagramHandle = (value = '') =>
  value
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .split(/[/?#]/)[0];

/**
 * Tiga foto untuk tali polaroid: kiri wanita, tengah sampul, kanan pria.
 * Slot tanpa foto diisi foto galeri yang belum dipakai, lalu inisial.
 */
export const stringPhotos = (data) => {
  const { wanita = {}, pria = {} } = data.mempelai ?? {};
  const pool = [...new Set([data.foto_sampul, ...(data.galeri ?? []), wanita.foto, pria.foto].filter(Boolean))];
  const used = new Set();
  const take = (preferred) => {
    const src = preferred && !used.has(preferred) ? preferred : pool.find((item) => !used.has(item));
    if (src) used.add(src);
    return src || '';
  };
  const middle = take(data.foto_sampul);
  return [
    { src: take(wanita.foto), label: wanita.panggilan, caption: wanita.panggilan },
    { src: middle, label: '&', caption: 'kita' },
    { src: take(pria.foto), label: pria.panggilan, caption: pria.panggilan },
  ];
};
