// PDF satu halaman berisi satu gambar JPEG, ukuran fisik tepat (mm) untuk percetakan.
// Tanpa pustaka: JPEG dimasukkan apa adanya (DCTDecode), jadi kualitasnya tidak berubah.

const PT_PER_MM = 72 / 25.4;
const pt = (mm) => (mm * PT_PER_MM).toFixed(2);

/**
 * jpeg: Blob JPEG; pixel: { w, h }; mediaMm: { w, h } ukuran halaman termasuk bleed;
 * bleedMm: lebar bleed tiap sisi (TrimBox = garis potong).
 */
export async function jpegToPdf(jpeg, { pixel, mediaMm, bleedMm = 0, title = 'Desain Booth' }) {
  const image = new Uint8Array(await jpeg.arrayBuffer());
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [];
  let length = 0;

  const push = (part) => {
    const bytes = typeof part === 'string' ? encoder.encode(part) : part;
    chunks.push(bytes);
    length += bytes.length;
  };
  const object = (number, body) => {
    offsets[number] = length;
    push(`${number} 0 obj\n${body}\nendobj\n`);
  };

  const width = pt(mediaMm.w);
  const height = pt(mediaMm.h);
  const trim = `[${pt(bleedMm)} ${pt(bleedMm)} ${pt(mediaMm.w - bleedMm)} ${pt(mediaMm.h - bleedMm)}]`;
  const content = `q ${width} 0 0 ${height} 0 0 cm /Im0 Do Q`;
  const safeTitle = title.replace(/[()\\]/g, '');

  push('%PDF-1.4\n');
  // Komentar biner: menandai berkas sebagai biner bagi program yang membacanya.
  push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  object(
    3,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /BleedBox [0 0 ${width} ${height}] ` +
      `/TrimBox ${trim} /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`
  );
  offsets[4] = length;
  push(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pixel.w} /Height ${pixel.h} /ColorSpace /DeviceRGB ` +
      `/BitsPerComponent 8 /Filter /DCTDecode /Length ${image.length} >>\nstream\n`
  );
  push(image);
  push('\nendstream\nendobj\n');
  object(5, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  object(6, `<< /Title (${safeTitle}) /Producer (Undangan Nikah) >>`);

  const xref = length;
  const rows = offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`);
  push(`xref\n0 ${offsets.length}\n0000000000 65535 f \n${rows.join('')}`);
  push(`trailer\n<< /Size ${offsets.length} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

  return new Blob(chunks, { type: 'application/pdf' });
}
