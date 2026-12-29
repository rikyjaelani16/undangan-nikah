import { Heart, Sparkles } from '../../../themes/kecil/art';
import { isPremium, safeColor, textOn } from '../../shared';

// Potongan kecil layar TV "Masa Kecil": perangko kategori, ikon QR coretan, benang merah tepi.
const WINE = '#74101d';
const FOREST = '#2c5024';
const CARD = '#fbf7ec';

const svg = (className) => ({ 'aria-hidden': true, focusable: 'false', className: `pointer-events-none select-none ${className}` });

/** Ikon QR digambar tangan, sewarna teks. */
export function QrDoodle({ className = '' }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" {...svg(className)}>
      <path d="M4 5C9 4 14 5 18 4C19 9 18 14 19 18C14 19 9 18 4 19C5 14 4 9 4 5Z" />
      <path d="M30 4C35 5 40 4 44 5C43 9 44 14 43 18C39 19 34 18 30 19C29 14 30 9 30 4Z" />
      <path d="M5 30C9 29 14 30 18 29C19 34 18 39 19 43C14 44 9 43 5 44C4 39 5 34 5 30Z" />
      <path d="M9 9H14V14H9ZM35 9H39V14H35ZM10 34H14V39H10Z" fill="currentColor" strokeWidth="1.6" />
      <path d="M25 6V12M25 17V24H31M37 24H44M29 30H34V36M40 30V35M25 30V44M31 42H37M42 40V44" />
    </svg>
  );
}

/** Benang merah yang turun bergelombang di tepi panel, dengan simpul hati. */
export function WavyThread({ className = '' }) {
  return (
    <svg viewBox="0 0 24 600" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" {...svg(className)}>
      <path
        vectorEffect="non-scaling-stroke"
        d="M12 0C4 30 20 60 12 90S4 150 12 180S20 240 12 270S4 330 12 360S20 420 12 450S4 510 12 540S20 590 12 600"
      />
    </svg>
  );
}

/** Cap pos bundar di sudut perangko tamu istimewa. */
function Postmark({ className = '', style }) {
  return (
    <svg viewBox="0 0 100 80" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" {...svg(className)} style={style}>
      <circle cx="40" cy="40" r="30" />
      <circle cx="40" cy="40" r="24" strokeWidth="1.2" />
      <path d="M28 40C30 34 36 34 40 39C44 34 50 34 52 40C52 46 46 50 40 54C34 50 28 46 28 40Z" fill="currentColor" stroke="none" />
      <path d="M72 30C80 32 88 28 96 30M72 40C80 42 88 38 96 40M72 50C80 52 88 48 96 50" />
    </svg>
  );
}

/**
 * Perangko kategori berwarna kategori, bergigi seperti perangko di undangan.
 * VIP/VVIP dsb. mendapat cahaya, kilau, bintang coretan, dan cap pos.
 */
export function CategoryStamp({ name, color, size = 'large' }) {
  const hex = safeColor(color, WINE);
  const ink = textOn(hex, FOREST, '#ffffff');
  const premium = isPremium(name);

  if (size !== 'large') {
    return (
      <span
        className="kctv-stamp-sm inline-flex max-w-[9.5vw] shrink-0 -rotate-2 items-center gap-[0.3vw] px-[0.6vw] pb-[0.05vw] pt-[0.15vw] text-[0.95vw] uppercase leading-[1.3] tracking-[0.1em]"
        style={{ backgroundColor: hex, color: ink, boxShadow: `0 0 0 0.12vw #f4efe2, 0 0 0 0.22vw ${hex}` }}
      >
        {premium && <Heart className="w-[0.8vw] shrink-0" />}
        <span className="truncate">{name}</span>
      </span>
    );
  }

  return (
    <span className="relative inline-flex items-center gap-[1.4vw]">
      {premium && (
        <span
          className="tv-glow absolute -inset-x-[3vw] -inset-y-[2vw] rounded-full blur-[1.6vw]"
          style={{ background: `radial-gradient(closest-side, ${hex}88, transparent)` }}
          aria-hidden="true"
        />
      )}
      {premium && (
        <span className="kctv-twinkle relative w-[3vw]" style={{ color: hex }}>
          <Sparkles className="w-full" />
        </span>
      )}
      <span className="relative -rotate-[4deg]">
        <span
          className="kctv-perf relative inline-flex p-[0.95vw]"
          style={{ backgroundColor: hex, '--kctv-hole': CARD, filter: 'drop-shadow(0.35vw 0.45vw 0 rgba(44,80,36,0.16))' }}
        >
          <span
            className="relative inline-flex overflow-hidden border-[0.16vw] border-dashed px-[2.4vw] pb-[0.5vw] pt-[0.7vw]"
            style={{ borderColor: `${ink}99`, color: ink }}
          >
            {premium && <span className="tv-shimmer absolute inset-0" aria-hidden="true" />}
            <span className="kc-marker relative whitespace-nowrap pl-[0.16em] text-[3vw] uppercase leading-none tracking-[0.16em]">
              {name}
            </span>
          </span>
        </span>
        {premium && (
          <Postmark className="absolute -right-[5.4vw] -top-[2.4vw] w-[6.8vw] rotate-[14deg] opacity-80" style={{ color: WINE }} />
        )}
      </span>
      {premium && (
        <span className="kctv-twinkle kctv-delay relative w-[3vw]" style={{ color: hex }}>
          <Sparkles className="w-full -scale-x-100" />
        </span>
      )}
    </span>
  );
}
