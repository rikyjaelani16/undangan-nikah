import defaultContent from '../data/config.json';

export { defaultContent };

export const CONTENT_TABLE = 'nikah_konten';

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// Isi dari database menimpa config.json. Objek digabung per kunci; daftar diganti utuh.
// Nilai yang jenisnya tidak cocok diabaikan agar halaman tidak rusak.
export function mergeContent(base, saved) {
  if (saved === undefined || saved === null) return base;
  if (Array.isArray(base)) return Array.isArray(saved) ? saved : base;
  if (isObject(base)) {
    if (!isObject(saved)) return base;
    const result = { ...base };
    for (const key of Object.keys(saved)) {
      result[key] = key in base ? mergeContent(base[key], saved[key]) : saved[key];
    }
    return result;
  }
  return typeof saved === typeof base ? saved : base;
}

export function buildContent(saved) {
  const content = mergeContent(defaultContent, saved);
  // Halaman selalu butuh foto sampul.
  return content.foto_sampul
    ? content
    : { ...content, foto_sampul: defaultContent.foto_sampul };
}
