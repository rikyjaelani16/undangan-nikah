import { readableText, safeColor } from './categories';

/** Label kategori berwarna. Tanpa kategori: tidak tampil, kecuali `emptyLabel` diisi. */
export default function CategoryChip({ category, emptyLabel = '', className = '' }) {
  if (!category) {
    if (!emptyLabel) return null;
    return (
      <span
        className={`inline-block rounded-full border border-line px-3 py-1 text-[11px] text-muted ${className}`}
      >
        {emptyLabel}
      </span>
    );
  }
  const color = safeColor(category.warna);
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-[11px] font-medium tracking-wide ${className}`}
      style={{ backgroundColor: color, color: readableText(color) }}
    >
      {category.nama}
    </span>
  );
}
