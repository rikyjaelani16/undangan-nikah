// Motif batik sebagai data-URI, untuk background-image yang diulang.

export const COLORS = {
  cream: '#F3EEE2',
  paper: '#FBF7EE',
  maroon: '#7A2E3A',
  rose: '#A85567',
  sage: '#6E8F6A',
  sageDark: '#4F6B4C',
  gold: '#C9A86A',
  ink: '#4A3A33',
};

const toUrl = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

// Awan mega mendung dalam kotak 100x60; lekuknya diulang mengecil seperti gradasi batik Cirebon.
export const CLOUD_PATH =
  'M8 44C2 44 0 36 6 32C4 24 14 20 20 24C22 14 34 10 42 16C48 6 64 6 68 16C76 10 88 14 88 24C96 24 100 34 94 40C98 46 92 52 86 50L14 50C8 52 4 48 8 44Z';
export const CLOUD_SCALES = [1, 0.82, 0.64, 0.46, 0.28];

const cloud = (x, y, scale, fg, bg, flip = false) => {
  // Tanpa warna latar, lekukan digambar sebagai garis saja.
  const paint = (i) =>
    bg === 'none'
      ? `fill="none" stroke="${fg}" stroke-width="${2.4 / CLOUD_SCALES[i]}"`
      : `fill="${i % 2 ? bg : fg}"`;
  const rings = CLOUD_SCALES.map(
    (s, i) =>
      `<path d="${CLOUD_PATH}" ${paint(i)} transform="translate(50 32) scale(${s}) translate(-50 -32)"/>`
  ).join('');
  const curl = `<path d="M14 50c-7 0-9-9-2-10c5-1 6 5 2 6" fill="none" stroke="${fg}" stroke-width="1.6" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale}) ${flip ? 'translate(-100 0)' : ''}">${rings}${curl}</g>`;
};

// Bunga empat kelopak (mirip kawung/kembang) di titik (x, y).
const petals = (x, y, size, fg) => {
  const petal = `M0 ${-size}C${size * 0.4} ${-size * 0.6} ${size * 0.4} ${-size * 0.25} 0 0C${-size * 0.4} ${-size * 0.25} ${-size * 0.4} ${-size * 0.6} 0 ${-size}Z`;
  const ring = [0, 90, 180, 270]
    .map((angle) => `<path d="${petal}" transform="rotate(${angle})"/>`)
    .join('');
  const dots = [45, 135, 225, 315]
    .map((angle) => `<circle r="${size * 0.09}" cx="0" cy="${-size * 0.72}" transform="rotate(${angle})"/>`)
    .join('');
  return `<g fill="${fg}" transform="translate(${x} ${y})">${ring}${dots}<circle r="${size * 0.16}"/></g>`;
};

/** Ubin tirai: awan mega mendung dan kembang, warna motif `fg` di atas `bg`. */
export const curtainTile = (fg, bg) =>
  toUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">` +
      `<rect width="180" height="180" fill="${bg}"/>` +
      `<g opacity="0.9">${cloud(6, 14, 0.62, fg, bg)}${cloud(96, 104, 0.62, fg, bg, true)}</g>` +
      `${petals(140, 40, 15, fg)}${petals(48, 132, 15, fg)}` +
      `<g fill="${fg}" opacity="0.7"><circle cx="100" cy="64" r="2"/><circle cx="20" cy="88" r="2"/><circle cx="160" cy="158" r="2"/><circle cx="84" cy="170" r="1.6"/></g>` +
      `</svg>`
  );

/** Ubin samar untuk latar bagian: hanya awan, sangat tipis. */
export const faintCloudTile = (fg, opacity = 0.08) =>
  toUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="160" viewBox="0 0 220 160">` +
      `<g opacity="${opacity}">${cloud(10, 10, 0.7, fg, 'none')}${cloud(118, 88, 0.7, fg, 'none', true)}</g>` +
      `</svg>`
  );

/** Tepi bergerigi tirai kanan (diulang vertikal). */
export const scallopTile = (fill, line) =>
  toUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="52" viewBox="0 0 34 52">` +
      `<path d="M34 0H20C8 4 6 16 15 26C6 36 8 48 20 52H34Z" fill="${fill}"/>` +
      `<path d="M26 3C17 7 15 17 22 26C15 35 17 45 26 49" fill="none" stroke="${line}" stroke-width="1.2" opacity="0.8"/>` +
      `<circle cx="27" cy="26" r="2.2" fill="${line}"/>` +
      `<path d="M30 13l2 2-2 2-2-2zM30 35l2 2-2 2-2-2z" fill="${line}" opacity="0.8"/>` +
      `</svg>`
  );

/** Pita segitiga (tumpal) di tepi kiri tirai, diulang vertikal. */
export const tumpalVerticalTile = (fg, bg) =>
  toUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">` +
      `<rect width="22" height="22" fill="${bg}"/>` +
      `<path d="M2 1L18 11L2 21Z" fill="none" stroke="${fg}" stroke-width="1.3"/>` +
      `<path d="M5 7L11 11L5 15Z" fill="${fg}"/>` +
      `</svg>`
  );

/** Pita tumpal mendatar untuk pemisah bagian. */
export const tumpalBandTile = (maroon, sage, cream) =>
  toUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="22" viewBox="0 0 28 22">` +
      `<rect width="28" height="3" fill="${sage}"/>` +
      `<path d="M0 4H28L14 21Z" fill="${maroon}"/>` +
      `<path d="M7 6H21L14 15Z" fill="none" stroke="${cream}" stroke-width="1"/>` +
      `<circle cx="14" cy="9" r="1.4" fill="${cream}"/>` +
      `</svg>`
  );
