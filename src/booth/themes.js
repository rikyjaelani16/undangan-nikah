// Tampilan foto booth per desain undangan: warna, huruf, dan teks bingkai.
// Ukuran huruf dalam satuan desain bingkai foto (lebar 1200).
const CORMORANT = '"Cormorant Garamond", Georgia, serif';
const JOST = '"Jost Variable", system-ui, sans-serif';

export const BOOTH_THEMES = {
  bunga: {
    label: 'Desain 1 · Bunga 3D',
    paper: '#FBF7EF',
    edge: '#E9DCC2',
    ink: '#3B2F22',
    accent: '#B08D57',
    accentInk: '#FFFDF8',
    muted: '#6B5A3E',
    eyebrow: { family: JOST, weight: 500, size: 24, spacing: 9, upper: true, color: '#8A6A2F', text: 'The Wedding of' },
    names: { family: CORMORANT, weight: 500, style: 'italic', size: 108, color: '#3B2F22' },
    amp: { family: CORMORANT, weight: 500, style: 'italic', color: '#B08D57' },
    date: { family: CORMORANT, weight: 500, style: 'italic', size: 38, color: '#6B5A3E' },
    body: { family: JOST, weight: 400, size: 32, color: '#3B2F22' },
    fonts: () => Promise.resolve(),
  },
  doodle: {
    label: 'Desain 2 · Doodle',
    paper: '#F1ECD9',
    edge: '#E0D5B6',
    ink: '#2B2A25',
    accent: '#8B3A44',
    accentInk: '#FFFDF6',
    second: '#5E6624',
    muted: '#5B574C',
    eyebrow: { family: '"Gaegu", "Comic Sans MS", cursive', weight: 700, size: 40, spacing: 2, color: '#5E6624', text: 'terima kasih sudah datang!' },
    names: { family: '"Gaegu", "Comic Sans MS", cursive', weight: 700, size: 112, color: '#8B3A44' },
    amp: { family: '"Gaegu", "Comic Sans MS", cursive', weight: 700, color: '#5E6624' },
    date: { family: '"Gaegu", "Comic Sans MS", cursive', weight: 400, size: 42, color: '#2B2A25' },
    body: { family: '"Gaegu", "Comic Sans MS", cursive', weight: 700, size: 38, color: '#2B2A25' },
    fonts: () => Promise.all([import('@fontsource/gaegu/latin-400.css'), import('@fontsource/gaegu/latin-700.css')]),
  },
  kecil: {
    label: 'Desain 3 · Masa Kecil',
    paper: '#E7DFCC',
    edge: '#D3C5A4',
    ink: '#2C5024',
    accent: '#9B2027',
    accentInk: '#F4DEB1',
    second: '#4D6038',
    stamp: '#F4DEB1',
    muted: '#4D6038',
    eyebrow: { family: '"Covered By Your Grace", cursive', weight: 400, size: 44, spacing: 3, color: '#4D6038', text: 'kenangan hari ini' },
    names: { family: '"Mansalva", cursive', weight: 400, size: 104, color: '#9B2027' },
    amp: { family: '"Damion", cursive', weight: 400, color: '#4D6038' },
    date: { family: '"Kalam", cursive', weight: 700, size: 36, color: '#2C5024' },
    body: { family: '"Kalam", cursive', weight: 700, size: 32, color: '#2C5024' },
    fonts: () =>
      Promise.all([
        import('@fontsource/mansalva/latin-400.css'),
        import('@fontsource/covered-by-your-grace/latin-400.css'),
        import('@fontsource/damion/latin-400.css'),
        import('@fontsource/kalam/latin-700.css'),
      ]),
  },
  pasundan: {
    label: 'Desain 4 · Pasundan',
    paper: '#F3EEE2',
    edge: '#E2D5BA',
    ink: '#4A3A33',
    accent: '#7A2E3A',
    accentInk: '#F8F1E4',
    // Pita marun ada di tepi poster, jadi area bleed ikut marun.
    bleed: '#7A2E3A',
    gold: '#C9A86A',
    second: '#4F6B4C',
    muted: '#4F6B4C',
    eyebrow: { family: JOST, weight: 500, size: 24, spacing: 9, upper: true, color: '#4F6B4C', text: 'Pernikahan' },
    names: { family: '"Pinyon Script", "Cormorant Garamond", cursive', weight: 400, size: 112, color: '#7A2E3A' },
    amp: { family: '"Pinyon Script", "Cormorant Garamond", cursive', weight: 400, color: '#A8843F' },
    date: { family: CORMORANT, weight: 500, style: 'italic', size: 38, color: '#4A3A33' },
    body: { family: CORMORANT, weight: 500, size: 36, color: '#4A3A33' },
    fonts: () => import('@fontsource/pinyon-script/latin-400.css'),
  },
  scrapbook: {
    label: 'Desain 5 · Scrapbook',
    paper: '#F2ECE4',
    edge: '#E0D3C2',
    ink: '#2B2522',
    accent: '#5A4A42',
    accentInk: '#F2ECE4',
    second: '#B98B6A',
    muted: '#6B5E57',
    eyebrow: { family: '"Caveat", cursive', weight: 700, size: 46, spacing: 1, color: '#B98B6A', text: 'hari bahagia kami' },
    names: { family: '"Caveat Brush", "Caveat", cursive', weight: 400, size: 116, color: '#2B2522' },
    amp: { family: '"Caveat Brush", "Caveat", cursive', weight: 400, color: '#B98B6A' },
    date: { family: '"Caveat", cursive', weight: 400, size: 46, color: '#5A4A42' },
    body: { family: '"Caveat", cursive', weight: 700, size: 42, color: '#2B2522' },
    fonts: () =>
      Promise.all([
        import('@fontsource/caveat-brush/latin-400.css'),
        import('@fontsource/caveat/latin-400.css'),
        import('@fontsource/caveat/latin-700.css'),
      ]),
  },
};

export const themeKeyOf = (key) => (BOOTH_THEMES[key] ? key : 'bunga');
export const boothTheme = (key) => BOOTH_THEMES[themeKeyOf(key)];

/** Font CSS ditulis untuk canvas: "italic 500 40px Family". */
export const fontOf = (spec, size = spec.size) =>
  `${spec.style || 'normal'} ${spec.weight || 400} ${Math.round(size)}px ${spec.family}`;

/** Memuat huruf tema sebelum dilukis ke canvas (canvas tidak menunggu font sendiri). */
export async function ensureFonts(theme) {
  try {
    await theme.fonts();
    if (!document.fonts) return;
    const specs = [theme.eyebrow, theme.names, theme.amp, theme.date, theme.body];
    await Promise.all(specs.map((spec) => document.fonts.load(fontOf(spec, 40), 'Aa&1')));
  } catch {
    // Huruf cadangan tetap terbaca.
  }
}

/** "Wanita & Pria" sesuai urutan di undangan. */
export const coupleOf = (content) =>
  [content?.mempelai?.wanita?.panggilan, content?.mempelai?.pria?.panggilan].filter(Boolean);
