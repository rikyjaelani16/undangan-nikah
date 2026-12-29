import { BrushStroke, Clothespin, Daisy, DriedSprig, Heart, Sunflower } from '../../../themes/scrapbook/art';
import { Tape } from '../../../themes/scrapbook/ui';
import { isPremium, safeColor, textOn } from '../../shared';

// Potongan desain scrapbook dalam ukuran vw untuk layar TV.
const INK = '#2B2522';
const BROWN = '#946A4B';

const initialOf = (text) => text?.trim().charAt(0).toUpperCase() || '';

/** Polaroid: foto atau inisial dengan huruf kuas. */
export function TvPolaroid({ src, label, caption, width }) {
  return (
    <figure className="sbtv-polaroid" style={{ width: `${width}vw`, padding: `${width * 0.06}vw ${width * 0.06}vw ${width * 0.17}vw` }}>
      <div className="aspect-square w-full overflow-hidden bg-[#E8DED2]">
        {src ? (
          <img src={src} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[linear-gradient(150deg,#D9C4AE,#BFA084)]">
            {initialOf(label) ? (
              <span className="sb-brush leading-none text-white/95" style={{ fontSize: `${width * 0.42}vw` }}>
                {initialOf(label)}
              </span>
            ) : null}
            <Heart className="mt-[0.4vw] h-[1vw] w-[1vw] text-white/80" />
          </div>
        )}
      </div>
      {caption && (
        <figcaption
          className="sb-hand truncate text-center leading-none text-[#6B5E57]"
          style={{ fontSize: `${width * 0.15}vw`, marginTop: `${width * 0.03}vw` }}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

// Tali goni: lebar W vw, koordinat dalam kotak 1000x240 (sama seperti lengkung SVG).
const W = 54;
const UNIT = W / 1000;
const sag = (x) => {
  const t = (x - 20) / 960;
  return 30 + 280 * t * (1 - t);
};
const HANGERS = [
  { x: 115, photo: 0, width: 9.2, rot: '-6deg', delay: '0s', dur: '3.4s' },
  { x: 308, tag: true, rot: '5deg', delay: '-0.8s', dur: '3s' },
  { x: 500, photo: 1, width: 10.6, rot: '2deg', delay: '-1.2s', dur: '4s' },
  { x: 692, tag: true, rot: '-5deg', delay: '-2.4s', dur: '3.2s' },
  { x: 885, photo: 2, width: 9.2, rot: '7deg', delay: '-2.1s', dur: '3.7s' },
];

/** Tali goni dengan polaroid berjepit kayu dan bunga kering di kedua ujung (seperti sampul undangan). */
export function HangingString({ photos }) {
  return (
    <div className="relative shrink-0" style={{ width: `${W}vw`, height: `${W * 0.35}vw` }} aria-hidden="true">
      <svg viewBox="0 0 1000 240" className="sb-string absolute inset-x-0 top-0 w-full overflow-visible" fill="none">
        <path d="M20 30Q500 170 980 30" stroke="#9C7652" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M20 30Q500 170 980 30" stroke="#D9C09C" strokeWidth="1.6" strokeDasharray="3 5" strokeLinecap="round" />
      </svg>

      {HANGERS.map((hanger) => {
        const photo = hanger.tag ? null : photos[hanger.photo];
        const width = hanger.tag ? 3.2 : hanger.width;
        return (
          <div
            key={hanger.x}
            className="sb-swing absolute"
            style={{
              left: `${hanger.x * UNIT - width / 2}vw`,
              top: `${sag(hanger.x) * UNIT - 0.9}vw`,
              width: `${width}vw`,
              '--sb-rot': hanger.rot,
              '--sb-delay': hanger.delay,
              '--sb-dur': hanger.dur,
            }}
          >
            <div className="mt-[1.1vw]">
              {photo ? (
                <TvPolaroid src={photo.src} label={photo.label} caption={photo.caption} width={width} />
              ) : (
                // Label kertas kraft berhati di antara foto.
                <div className="flex aspect-[4/5] w-full items-center justify-center rounded-[0.35vw] bg-[#CDAE8A] shadow-[0_0.5vw_0.8vw_-0.4vw_rgba(60,45,35,0.5)]">
                  <Heart className="h-[1.3vw] w-[1.3vw] text-[#C0605A]" />
                </div>
              )}
            </div>
            <Clothespin
              className={`absolute left-1/2 top-0 -translate-x-1/2 -translate-y-[40%] drop-shadow-[0_0.1vw_0.08vw_rgba(60,45,35,0.3)] ${
                hanger.tag ? 'w-[1vw]' : 'w-[1.45vw]'
              }`}
            />
          </div>
        );
      })}

      {/* Bunga kering di kedua ujung tali. */}
      <DriedSprig className="sb-sway absolute -left-[2.2vw] -top-[3.6vw] w-[5.4vw] -rotate-[30deg]" />
      <Sunflower stem={false} className="sb-float absolute -left-[2.6vw] -top-[1.6vw] w-[7vw]" />
      <Daisy stem={false} className="absolute left-[3.2vw] top-[1.6vw] w-[3.4vw]" />
      <DriedSprig className="sb-sway absolute -right-[2.2vw] -top-[3.6vw] w-[5.4vw] -scale-x-100 rotate-[30deg]" />
      <Sunflower stem={false} className="sb-float absolute -right-[2.4vw] -top-[1.4vw] w-[6.4vw] [animation-delay:-2s]" />
      <Daisy stem={false} className="absolute right-[3.4vw] top-[1.8vw] w-[3.6vw] rotate-12" />
    </div>
  );
}

/** Tulisan tangan terang di atas coretan kuas cokelat (label tanggal undangan). */
export function BrushBanner({ children, size = 1.9, className = '' }) {
  return (
    <div className={`relative inline-flex max-w-full items-center justify-center px-[2.6vw] py-[0.75vw] ${className}`}>
      <BrushStroke className="absolute inset-0 h-full w-full text-[#6E5444]" />
      <span className="sb-hand relative font-bold leading-tight tracking-wide text-[#FBF6EF]" style={{ fontSize: `${size}vw` }}>
        {children}
      </span>
    </div>
  );
}

/** Garis titik-titik dengan hati di tengah. */
export function DottedHeart({ tone = 'white', className = '' }) {
  const white = tone === 'white';
  const dots = white ? 'border-white/90' : 'border-[#B98B6A]/70';
  return (
    <div aria-hidden="true" className={`flex items-center justify-center gap-[0.9vw] ${className}`}>
      <span className={`h-0 w-[7vw] border-t-[0.22vw] border-dotted ${dots}`} />
      <Heart
        className={`h-[1.1vw] w-[1.1vw] ${white ? 'text-white drop-shadow-[0_1px_1px_rgba(90,74,66,0.35)]' : 'text-[#C0605A]'}`}
      />
      <span className={`h-0 w-[7vw] border-t-[0.22vw] border-dotted ${dots}`} />
    </div>
  );
}

/** Coretan bergelombang di bawah nama tamu istimewa, berwarna kategori. */
export function Squiggle({ color, className = '' }) {
  return (
    <svg viewBox="0 0 300 20" preserveAspectRatio="none" className={className} fill="none" aria-hidden="true">
      <path
        d="M4 12C30 4 52 18 78 10S126 4 150 11 200 18 224 9 272 6 296 12"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

/** Label kategori warna kategori; VIP/VVIP berupa prangko bertepi putus-putus, diselotip dan berkilau. */
export function CategoryTag({ name, color, size = 'large' }) {
  const hex = safeColor(color, BROWN);
  const text = textOn(hex, INK);
  const premium = isPremium(name);

  if (size !== 'large') {
    return (
      <span
        className="inline-block max-w-full shrink-0 truncate rounded-[0.4vw] px-[0.6vw] py-[0.12vw] text-[0.78vw] font-medium uppercase tracking-[0.16em]"
        style={{ backgroundColor: hex, color: text }}
      >
        {name}
      </span>
    );
  }

  return (
    <span className={`relative inline-flex ${premium ? '-rotate-2' : 'rotate-1'}`}>
      {premium && (
        <span
          className="tv-glow absolute -inset-[1.4vw] rounded-full blur-[1.4vw]"
          style={{ background: `radial-gradient(closest-side, ${hex}AA, transparent)` }}
          aria-hidden="true"
        />
      )}
      <span
        className={`sbtv-tag relative overflow-hidden font-medium uppercase ${
          premium
            ? 'rounded-[0.7vw] px-[3vw] py-[1vw] text-[1.9vw] tracking-[0.35em]'
            : 'rounded-[0.9vw] px-[2.6vw] py-[0.7vw] text-[1.6vw] tracking-[0.3em]'
        }`}
        style={{ backgroundColor: hex, color: text }}
      >
        {premium && (
          <>
            <span className="tv-shimmer absolute inset-0" aria-hidden="true" />
            <span
              className="absolute inset-[0.42vw] rounded-[0.4vw] border-[0.14vw] border-dashed"
              style={{ borderColor: `${text}AA` }}
              aria-hidden="true"
            />
          </>
        )}
        <span className="relative flex items-center gap-[1vw]">
          {premium && <Heart className="h-[1.1vw] w-[1.1vw] opacity-90" />}
          {/* tracking menambah jarak di kanan huruf terakhir; dikompensasi supaya tetap di tengah. */}
          <span className="mr-[-0.35em]">{name}</span>
          {premium && <Heart className="ml-[0.35em] h-[1.1vw] w-[1.1vw] opacity-90" />}
        </span>
      </span>
      {premium && <Tape tone="stripe" className="sbtv-tape-sm -top-[0.75vw] left-1/2 -translate-x-1/2 -rotate-6" />}
    </span>
  );
}
