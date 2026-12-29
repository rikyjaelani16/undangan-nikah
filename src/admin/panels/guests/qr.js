import QRCode from 'qrcode';
import { readableText, safeColor } from './categories';

// QR tamu berisi link undangan pribadi (…/?to=Nama&k=KODE); pemindai membaca kode dari ?k=.
export const qrDataUrl = (text, width = 512) =>
  QRCode.toDataURL(text, { width, margin: 2, errorCorrectionLevel: 'M' });

const SERIF = '"Cormorant Garamond", Georgia, serif';
const SANS = '"Jost Variable", system-ui, sans-serif';
const MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

const INK = '#2B2A25';
const MUTED = '#6B665A';
const BRONZE = '#855838';
const LINE = '#D9CFBE';

/** Nama berkas aman untuk semua sistem operasi: QR-Budi-Santoso-ABCD2345.png */
export function qrFileName(nama, kode) {
  const safeName =
    String(nama ?? '')
      .normalize('NFKD')
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'tamu';
  return `QR-${safeName}-${kode}.png`;
}

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Gambar QR gagal dibuat.'));
    image.src = src;
  });

async function fontsReady() {
  if (!document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load(`500 40px ${SERIF}`),
      document.fonts.load(`400 24px ${SANS}`),
      document.fonts.load(`500 24px ${SANS}`),
    ]);
  } catch {
    // Font cadangan sistem tetap terbaca.
  }
}

/** Memecah teks menjadi baris selebar `maxWidth`, paling banyak `maxLines` (sisanya diberi "…"). */
function wrapText(ctx, text, maxWidth, maxLines) {
  const words = String(text ?? '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  const pushWord = (word) => {
    // Kata yang lebih lebar dari kartu dipotong per huruf.
    let rest = word;
    while (ctx.measureText(rest).width > maxWidth && rest.length > 1) {
      let cut = rest.length - 1;
      while (cut > 1 && ctx.measureText(rest.slice(0, cut)).width > maxWidth) cut -= 1;
      lines.push(rest.slice(0, cut));
      rest = rest.slice(cut);
    }
    return rest;
  };

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) current = candidate;
    else {
      if (current) lines.push(current);
      current = pushWord(word);
    }
  }
  if (current) lines.push(current);

  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (last && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    kept[maxLines - 1] = `${last.trimEnd()}…`;
    return kept;
  }
  return lines;
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

/**
 * Kartu QR siap cetak/kirim: judul (nama mempelai), QR, nama tamu, instansi, kategori, kode.
 * Mengembalikan Blob PNG.
 */
export async function composeQrCard({ link, nama, instansi, category, kode, title }) {
  await fontsReady();
  const qr = await loadImage(await qrDataUrl(link, 640));

  const width = 720;
  const pad = 56;
  const textWidth = width - pad * 2;
  const qrSize = 520;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  // Ukur dulu semua teks untuk menentukan tinggi kartu.
  ctx.font = `500 30px ${SERIF}`;
  const titleLines = title ? wrapText(ctx, title, textWidth, 2) : [];
  ctx.font = `500 44px ${SERIF}`;
  const nameLines = wrapText(ctx, nama, textWidth, 3);
  ctx.font = `400 24px ${SANS}`;
  const instansiLines = instansi ? wrapText(ctx, instansi, textWidth, 2) : [];
  ctx.font = `500 24px ${SANS}`;
  const chipLabel = category ? wrapText(ctx, category.nama.toUpperCase(), textWidth - 56, 1)[0] : '';

  const blocks = [
    { height: pad - 8 },
    ...(titleLines.length ? [{ height: titleLines.length * 38 + 16 }] : []),
    { height: qrSize + 20 },
    { height: nameLines.length * 50 + 8 },
    ...(instansiLines.length ? [{ height: instansiLines.length * 32 + 8 }] : []),
    ...(chipLabel ? [{ height: 72 }] : []),
    { height: 56 },
    { height: pad - 16 },
  ];
  const height = blocks.reduce((sum, block) => sum + block.height, 0);

  // Skala 2x agar tajam saat dicetak.
  const scale = 2;
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  const center = width / 2;
  let y = pad - 8;

  if (titleLines.length) {
    ctx.fillStyle = BRONZE;
    ctx.font = `500 30px ${SERIF}`;
    titleLines.forEach((line, index) => ctx.fillText(line, center, y + 30 + index * 38));
    y += titleLines.length * 38 + 16;
  }

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qr, center - qrSize / 2, y, qrSize, qrSize);
  y += qrSize + 20;

  ctx.fillStyle = INK;
  ctx.font = `500 44px ${SERIF}`;
  nameLines.forEach((line, index) => ctx.fillText(line, center, y + 40 + index * 50));
  y += nameLines.length * 50 + 8;

  if (instansiLines.length) {
    ctx.fillStyle = MUTED;
    ctx.font = `400 24px ${SANS}`;
    instansiLines.forEach((line, index) => ctx.fillText(line, center, y + 26 + index * 32));
    y += instansiLines.length * 32 + 8;
  }

  if (chipLabel) {
    const color = safeColor(category.warna);
    ctx.font = `500 24px ${SANS}`;
    const chipWidth = Math.min(textWidth, ctx.measureText(chipLabel).width + 56);
    roundRect(ctx, center - chipWidth / 2, y + 12, chipWidth, 48, 24);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = readableText(color);
    ctx.fillText(chipLabel, center, y + 45);
    y += 72;
  }

  ctx.fillStyle = INK;
  ctx.font = `600 34px ${MONO}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
  ctx.fillText(kode, center, y + 40);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Gambar gagal dibuat.'))), 'image/png');
  });
}

export function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const escapeHtml = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
  );

/**
 * Menulis halaman cetak berisi kartu QR ke jendela `win` (dibuka langsung saat tombol diklik
 * agar tidak diblokir browser), lalu membuka dialog cetak.
 * cards: [{ link, nama, instansi, category, kode }]
 */
export async function writePrintPage(win, { cards, title }) {
  const images = [];
  for (const card of cards) {
    // Berurutan supaya browser tetap responsif untuk daftar panjang.
    images.push(await qrDataUrl(card.link, 360));
  }
  if (win.closed) return;

  const items = cards
    .map((card, index) => {
      const color = card.category ? safeColor(card.category.warna) : '';
      const chip = card.category
        ? `<span class="chip" style="background:${color};color:${readableText(color)}">${escapeHtml(card.category.nama)}</span>`
        : '';
      const instansi = card.instansi ? `<p class="instansi">${escapeHtml(card.instansi)}</p>` : '';
      return `<figure class="card">
  <img src="${images[index]}" alt="QR ${escapeHtml(card.nama)}">
  <p class="nama">${escapeHtml(card.nama)}</p>
  ${instansi}
  ${chip}
  <p class="kode">${escapeHtml(card.kode)}</p>
</figure>`;
    })
    .join('\n');

  const heading = title ? `<h1>${escapeHtml(title)}</h1>` : '';
  win.document.open();
  win.document.write(`<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>QR Tamu${title ? ` - ${escapeHtml(title)}` : ''}</title>
<style>
  @page { size: A4; margin: 10mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Jost Variable", system-ui, sans-serif; color: ${INK}; }
  h1 { font-family: "Cormorant Garamond", Georgia, serif; font-weight: 500; font-size: 18pt; text-align: center; margin: 0 0 6mm; }
  .hint { text-align: center; font-size: 9pt; color: ${MUTED}; margin: 0 0 6mm; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; }
  .card { margin: 0; padding: 4mm; border: 1px dashed ${LINE}; text-align: center; break-inside: avoid; page-break-inside: avoid; }
  .card img { width: 45mm; height: 45mm; image-rendering: pixelated; display: block; margin: 0 auto 2mm; }
  .nama { font-family: "Cormorant Garamond", Georgia, serif; font-weight: 600; font-size: 13pt; line-height: 1.15; margin: 0; overflow-wrap: anywhere; }
  .instansi { font-size: 8.5pt; color: ${MUTED}; margin: 1mm 0 0; overflow-wrap: anywhere; }
  .chip { display: inline-block; margin-top: 1.5mm; padding: 0.6mm 3mm; border-radius: 99px; font-size: 8pt; font-weight: 500; letter-spacing: 0.05em; text-transform: uppercase; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .kode { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 10pt; font-weight: 600; letter-spacing: 0.15em; margin: 1.5mm 0 0; }
  @media print { .hint { display: none; } }
</style>
</head>
<body>
${heading}
<p class="hint">${cards.length} kartu. Dialog cetak terbuka otomatis; tutup tab ini setelah selesai.</p>
<main class="grid">
${items}
</main>
</body>
</html>`);
  win.document.close();

  // Tunggu semua gambar QR siap sebelum mencetak.
  await Promise.all(
    [...win.document.images].map((image) =>
      image.complete
        ? null
        : new Promise((resolve) => {
            image.addEventListener('load', resolve, { once: true });
            image.addEventListener('error', resolve, { once: true });
          })
    )
  );
  if (!win.closed) {
    win.focus();
    win.print();
  }
}
