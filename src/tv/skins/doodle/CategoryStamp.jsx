import { Sparkles } from '../../../themes/doodle/art';
import { isPremium, safeColor, textOn } from '../../shared';

const MARUN = '#8B3A44';
const INK = '#2B2A25';
const PAPER = '#FFFDF6';

/** Stiker kategori berwarna kategori; VIP/VVIP dsb. mendapat cahaya, kilau, dan bintang coretan. */
export default function CategoryStamp({ name, color, size = 'large' }) {
  const hex = safeColor(color, MARUN);
  const ink = textOn(hex, INK, PAPER);
  const premium = isPremium(name);

  if (size !== 'large') {
    return (
      <span
        className="ddtv-stamp-sm inline-block max-w-[9vw] shrink-0 -rotate-2 truncate px-[0.6vw] pb-[0.05vw] pt-[0.1vw] text-[0.95vw] font-bold uppercase leading-[1.3] tracking-[0.12em]"
        style={{ backgroundColor: hex, color: ink, boxShadow: `0 0 0 0.12vw ${PAPER}, 0 0 0 0.22vw ${hex}` }}
      >
        {premium && '★ '}
        {name}
      </span>
    );
  }

  return (
    <span className="relative inline-flex items-center gap-[1.2vw]">
      {premium && (
        <span
          className="tv-glow absolute -inset-x-[2vw] -inset-y-[1.4vw] rounded-full blur-[1.4vw]"
          style={{ background: `radial-gradient(closest-side, ${hex}99, transparent)` }}
          aria-hidden="true"
        />
      )}
      {premium && (
        <span className="ddtv-twinkle relative w-[2.6vw]" style={{ color: hex }}>
          <Sparkles className="w-full !text-current" />
        </span>
      )}
      <span className="relative -rotate-3">
        <span
          className="ddtv-stamp relative inline-flex overflow-hidden px-[2.6vw] pb-[0.35vw] pt-[0.5vw] text-[2.4vw] font-bold uppercase leading-none tracking-[0.22em]"
          style={{
            backgroundColor: hex,
            color: ink,
            boxShadow: `0 0 0 0.3vw ${PAPER}, 0 0 0 0.55vw ${hex}, 0.5vw 0.7vw 0 0.55vw rgba(43,42,37,0.14)`,
          }}
        >
          <span
            className="ddtv-stamp pointer-events-none absolute inset-[0.35vw] border-[0.14vw] border-dashed opacity-60"
            style={{ borderColor: ink }}
            aria-hidden="true"
          />
          {premium && <span className="tv-shimmer absolute inset-0" aria-hidden="true" />}
          <span className="relative pl-[0.22em]">{name}</span>
        </span>
      </span>
      {premium && (
        <span className="ddtv-twinkle ddtv-delay relative w-[2.6vw]" style={{ color: hex }}>
          <Sparkles className="w-full -scale-x-100 !text-current" />
        </span>
      )}
    </span>
  );
}
