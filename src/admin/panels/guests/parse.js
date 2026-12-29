import { categoryKey } from './categories';

export const NAME_MAX = 60;
export const PHONE_MAX = 20;
export const INSTANSI_MAX = 80;

export const cleanName = (value) => String(value ?? '').trim().replace(/\s+/g, ' ');
export const cleanPhone = (value) => String(value ?? '').trim().replace(/[^\d+]/g, '');

// Hanya angka dan tanda baca telepon, minimal 8 angka, supaya gelar "S.T." tidak ikut.
const looksLikePhone = (value) =>
  /^\+?[\d\s().-]+$/.test(value) && value.replace(/\D/g, '').length >= 8;

/** "0812…", "+62 812…", "62812…", atau "812…" menjadi "62812…". */
export const toWaNumber = (value) => {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('620')) return `62${digits.slice(3)}`;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8') && !value.trim().startsWith('+')) return `62${digits}`;
  return digits;
};

export const guestKey = (nama, noWa) => `${cleanName(nama).toLowerCase()}|${toWaNumber(noWa)}`;

const SEPARATOR = /([,;\t])/;
const trimSeparators = (value) => cleanName(value.replace(/^[,;\t\s]+|[,;\t\s]+$/g, ''));

/**
 * Satu baris tamu (koma, titik koma, atau tab dari spreadsheet):
 *   "Nama"
 *   "Nama, 08xxx"
 *   "Nama, 08xxx, Kategori"
 *   "Nama, 08xxx, Kategori, Instansi"     (instansi boleh memuat koma)
 *   "Nama, , Kategori"                     (nomor dikosongkan)
 *   "Nama, Kategori"                       (hanya bila kategori itu ada)
 * Nama boleh memuat koma, misalnya gelar "Budi, S.T.".
 *
 * Hasil: { nama, no_wa, instansi, kategori_id, problem, source }.
 * kategori_id undefined = baris tidak menyebut kategori (pakai kategori bawaan).
 */
export function parseLine(line, categoriesByKey) {
  const parts = line.split(SEPARATOR); // [teks, pemisah, teks, pemisah, ...]
  const tokens = parts.filter((_, index) => index % 2 === 0).map((token) => token.trim());
  const textBefore = (tokenIndex) => trimSeparators(parts.slice(0, tokenIndex * 2 - 1).join(''));
  const textFrom = (tokenIndex) => trimSeparators(parts.slice(tokenIndex * 2).join(''));

  const row = { nama: cleanName(line), no_wa: '', instansi: '', kategori_id: undefined, problem: '', source: line };

  const phoneIndex = tokens.findIndex((token, index) => index > 0 && (!token || looksLikePhone(token)));
  if (phoneIndex > 0) {
    row.nama = textBefore(phoneIndex);
    row.no_wa = cleanPhone(tokens[phoneIndex]);
    const kategori = cleanName(tokens[phoneIndex + 1] ?? '');
    row.instansi = textFrom(phoneIndex + 2);
    if (kategori) {
      const category = categoriesByKey.get(categoryKey(kategori));
      if (category) row.kategori_id = category.id;
      else row.problem = `kategori "${kategori}" tidak dikenal`;
    }
    return row;
  }

  // Tanpa nomor: kolom kedua dst. dianggap kategori hanya bila namanya cocok persis.
  const categoryIndex = tokens.findIndex(
    (token, index) => index > 0 && categoriesByKey.has(categoryKey(token))
  );
  if (categoryIndex > 0) {
    row.nama = textBefore(categoryIndex);
    row.kategori_id = categoriesByKey.get(categoryKey(tokens[categoryIndex])).id;
    row.instansi = textFrom(categoryIndex + 1);
  }
  return row;
}

export const problemWith = ({ nama, no_wa: noWa, instansi = '', problem = '' }) => {
  if (problem) return problem;
  if (!nama) return 'nama kosong';
  if (nama.length > NAME_MAX) return `nama lebih dari ${NAME_MAX} karakter`;
  if (noWa.length > PHONE_MAX) return 'nomor terlalu panjang';
  if (instansi.length > INSTANSI_MAX) return `instansi lebih dari ${INSTANSI_MAX} karakter`;
  return '';
};
