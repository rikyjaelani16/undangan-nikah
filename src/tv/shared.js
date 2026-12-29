// Bagian layar TV yang sama untuk semua tema: logika tampilan kartu, warna kategori, status.
export const LEAVE_MS = 600;

export const safeColor = (value, fallback = '#B08D57') => (/^#[0-9a-f]{6}$/i.test(value ?? '') ? value : fallback);

/** Warna teks yang terbaca di atas `hex`. */
export function textOn(hex, dark = '#3B2F22', light = '#FFFFFF') {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.62 ? dark : light;
}

// Kategori "mewah" mendapat kilau: VIP, VVIP, Tamu Kehormatan, dst.
export const isPremium = (name) => /v+\.?\s?i\.?\s?p|kehormatan|istimewa|utama/i.test(name ?? '');

/** Ukuran huruf nama tamu menurut panjangnya, dalam satuan vw. */
export function nameSize(name, scale = 1) {
  const length = name.length;
  const size = length > 40 ? 4.4 : length > 28 ? 5.4 : length > 18 ? 6.4 : 7.6;
  return { fontSize: `${(size * scale).toFixed(2)}vw` };
}

export const timeFormat = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' });

export const STATUS = {
  live: { color: '#5F8A4E', label: 'Terhubung' },
  connecting: { color: '#C9A35B', label: 'Menghubungkan…' },
  error: { color: '#B03A2E', label: 'Koneksi terputus, mencoba lagi…' },
};

export const coupleNames = (content) =>
  content ? [content.mempelai?.wanita?.panggilan, content.mempelai?.pria?.panggilan].filter(Boolean).join(' & ') : '';

/**
 * Animasi dasar: .tv-card-in (anak muncul berurutan), .tv-shimmer, .tv-glow, .tv-item-in, .tv-pulse.
 * Semua dimatikan bila pengguna memilih kurangi gerakan.
 */
export const BASE_CSS = `
  .tv-layer { transition: opacity ${LEAVE_MS}ms ease; }
  @media (prefers-reduced-motion: no-preference) {
    .tv-card-in > * { animation: tv-rise 900ms cubic-bezier(.2,.7,.2,1) both; }
    .tv-card-in > *:nth-child(2) { animation-delay: 120ms; }
    .tv-card-in > *:nth-child(3) { animation-delay: 220ms; }
    .tv-card-in > *:nth-child(4) { animation-delay: 380ms; }
    .tv-card-in > *:nth-child(5) { animation-delay: 560ms; animation-name: tv-pop; }
    .tv-card-in > *:nth-child(6) { animation-delay: 800ms; }
    .tv-shimmer {
      background: linear-gradient(110deg, transparent 35%, rgba(255,255,255,.6) 50%, transparent 65%);
      background-size: 260% 100%;
      animation: tv-shimmer 3s ease-in-out infinite;
    }
    .tv-glow { animation: tv-glow 2.4s ease-in-out infinite alternate; }
    .tv-item-in { animation: tv-item 700ms ease both; }
    .tv-pulse { animation: tv-pulse 1.4s ease-in-out infinite; }
  }
  @keyframes tv-rise { from { opacity: 0; transform: translateY(2vw); filter: blur(6px); } to { opacity: 1; transform: none; filter: none; } }
  @keyframes tv-pop { 0% { opacity: 0; transform: scale(.6); } 70% { opacity: 1; transform: scale(1.06); } 100% { transform: none; } }
  @keyframes tv-shimmer { from { background-position: 130% 0; } to { background-position: -130% 0; } }
  @keyframes tv-glow { from { opacity: .45; transform: scale(.94); } to { opacity: 1; transform: scale(1.06); } }
  @keyframes tv-item { from { opacity: 0; transform: translateX(1.5vw); } to { opacity: 1; transform: none; } }
  @keyframes tv-pulse { 50% { opacity: .3; } }
`;
