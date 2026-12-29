import adminClient from '../../adminClient';

// Kategori tamu (VIP, VVIP, ...) dipakai bersama oleh panel Tamu dan panel Kategori.
export const CATEGORY_TABLE = 'nikah_kategori';
export const CATEGORY_COLUMNS = 'id, nama, warna, souvenir, urutan';
export const CATEGORY_NAME_MAX = 30;
export const SOUVENIR_MAX = 80;
export const DEFAULT_COLOR = '#8B6F47';
export const COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

// Panel admin tetap terpasang setelah dibuka, jadi perubahan diberitahukan lewat event
// agar panel lain memuat ulang datanya.
export const CATEGORIES_CHANGED = 'nikah:kategori-berubah';
export const GUESTS_CHANGED = 'nikah:tamu-berubah';

export const announce = (name) => window.dispatchEvent(new Event(name));

export async function fetchCategories() {
  const { data, error } = await adminClient
    .from(CATEGORY_TABLE)
    .select(CATEGORY_COLUMNS)
    .order('urutan')
    .order('nama');
  return { categories: data ?? [], error };
}

/** Kunci pencocokan nama kategori: tanpa beda huruf besar/kecil dan spasi berlebih. */
export const categoryKey = (nama) => String(nama ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

const channel = (value) => {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex) => {
  const value = COLOR_PATTERN.test(hex ?? '') ? hex : DEFAULT_COLOR;
  const [r, g, b] = [1, 3, 5].map((index) => channel(parseInt(value.slice(index, index + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const DARK_TEXT = '#2B2A25';
const LIGHT_TEXT = '#FFFFFF';

/** Warna teks (gelap atau putih) yang kontrasnya paling tinggi di atas warna kategori. */
export function readableText(hex) {
  const bg = luminance(hex);
  const darkContrast = (bg + 0.05) / (luminance(DARK_TEXT) + 0.05);
  const lightContrast = 1.05 / (bg + 0.05);
  return darkContrast >= lightContrast ? DARK_TEXT : LIGHT_TEXT;
}

export const safeColor = (hex) => (COLOR_PATTERN.test(hex ?? '') ? hex : DEFAULT_COLOR);
