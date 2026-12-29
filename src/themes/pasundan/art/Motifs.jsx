import { CLOUD_PATH, CLOUD_SCALES, COLORS, tumpalBandTile } from './patterns';
import { Bloom, Leaf, Lily, Sprig } from './Flora';

/** Awan mega mendung berlapis, untuk dipakai di dalam <svg> (kotak 100x60). */
export function CloudGlyph({ fg = COLORS.maroon, bg = COLORS.cream, x = 0, y = 0, scale = 1, flip = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})${flip ? ' translate(-100 0)' : ''}`}>
      {CLOUD_SCALES.map((s, index) => (
        <path
          key={s}
          d={CLOUD_PATH}
          fill={index % 2 ? bg : fg}
          transform={`translate(50 32) scale(${s}) translate(-50 -32)`}
        />
      ))}
      <path d="M14 50c-7 0-9-9-2-10c5-1 6 5 2 6" fill="none" stroke={fg} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

export function MegaMendung({ className = '', fg, bg, flip }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 56" className={className}>
      <CloudGlyph fg={fg} bg={bg} flip={flip} />
    </svg>
  );
}

/** Garis pemisah dengan awan kecil di tengah. */
export function Ornament({ className = '', color = COLORS.maroon, bg = COLORS.cream }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 30" className={className}>
      <path d="M4 15H76M144 15H216" stroke={color} strokeWidth="0.8" />
      <path d="M60 15l6-4 6 4-6 4zM148 15l6-4 6 4-6 4z" fill={COLORS.gold} />
      <circle cx="4" cy="15" r="1.6" fill={color} />
      <circle cx="216" cy="15" r="1.6" fill={color} />
      <CloudGlyph x={82} y={-2} scale={0.56} fg={color} bg={bg} />
    </svg>
  );
}

/** Pita segitiga tumpal selebar wadah. */
export function TumpalBand({ className = '', flip = false }) {
  return (
    <div
      aria-hidden="true"
      className={`h-[22px] w-full bg-repeat-x ${flip ? 'rotate-180' : ''} ${className}`}
      style={{ backgroundImage: tumpalBandTile(COLORS.maroon, COLORS.sage, COLORS.cream), backgroundPosition: 'center top' }}
    />
  );
}

/** Judul bagian: label kecil, judul huruf sambung, lalu ornamen. */
export function Heading({ eyebrow, children, light = false, className = '' }) {
  return (
    <div className={`text-center ${className}`}>
      {eyebrow && <p className={`ps-eyebrow ${light ? '!text-[#E8D6A8]' : ''}`}>{eyebrow}</p>}
      <h2 className={`ps-script mt-2 text-[clamp(2.5rem,12vw,3.1rem)] leading-[1.15] ${light ? 'text-[#F8F1E4]' : 'text-[#7A2E3A]'}`}>
        {children}
      </h2>
      <Ornament className="mx-auto mt-2 w-44" color={light ? '#F3EEE2' : COLORS.maroon} bg={light ? COLORS.maroon : COLORS.cream} />
    </div>
  );
}

/** Sudut bingkai: awan kecil dan sulur. Diputar untuk tiap pojok. */
function FrameCorner({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 60" className={`absolute h-12 w-12 ${className}`}>
      <path d="M2 40V2H40" fill="none" stroke={COLORS.maroon} strokeWidth="1.4" />
      <path d="M8 34V8H34" fill="none" stroke={COLORS.gold} strokeWidth="0.9" />
      <CloudGlyph x={10} y={8} scale={0.3} fg={COLORS.maroon} bg={COLORS.paper} />
      <path d="M2 2l6 6" stroke={COLORS.maroon} strokeWidth="1.2" />
      <circle cx="44" cy="2" r="1.8" fill={COLORS.maroon} />
      <circle cx="2" cy="44" r="1.8" fill={COLORS.maroon} />
    </svg>
  );
}

/** Kotak berbingkai ganda (marun + emas) dengan awan di keempat sudut. */
export function BatikFrame({ children, className = '' }) {
  return (
    <div className={`relative border border-[#7A2E3A]/40 bg-[#FBF7EE] p-1.5 shadow-[0_18px_40px_-28px_rgba(74,58,51,0.6)] ${className}`}>
      <div className="relative border border-[#C9A86A]/70 px-6 py-10">
        {children}
      </div>
      <FrameCorner className="-left-1 -top-1" />
      <FrameCorner className="-right-1 -top-1 rotate-90" />
      <FrameCorner className="-bottom-1 -right-1 rotate-180" />
      <FrameCorner className="-bottom-1 -left-1 -rotate-90" />
    </div>
  );
}

/** Rangkaian lili kecil di pojok kartu. */
export function LilyCorner({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" className={`pointer-events-none absolute ${className}`}>
      <g className="ps-sway" style={{ transformOrigin: '10px 10px' }}>
        <Leaf x={14} y={14} rotate={120} scale={0.9} />
        <Leaf x={14} y={14} rotate={160} scale={0.75} fill="#557553" />
        <Sprig x={10} y={12} rotate={140} scale={0.9} />
        <Bloom x={58} y={22} scale={0.5} rotate={20} color="#D98A98" inner="#EDB7BF" edge="#A85567" />
        <Lily x={28} y={34} scale={0.62} rotate={12} />
      </g>
    </svg>
  );
}

/** Burung pipit terbang; sayapnya dikepak lewat CSS. */
export function Sparrow({ className = '', style }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 34" className={className} style={style}>
      <path d="M34 20L47 25L43 19L47 15Z" fill="#7A4E45" />
      <path d="M8 20C13 13 27 12 35 17C37 18 39 18 41 17C39 22 34 24 29 24C22 27 13 26 8 20Z" fill="#A6766A" stroke="#5E3B35" strokeWidth="0.6" />
      <path d="M12 22C18 25 26 25 32 22" fill="none" stroke="#EBD9CC" strokeWidth="1.2" opacity="0.8" />
      <circle cx="11" cy="17" r="4.6" fill="#8E5D52" />
      <circle cx="10" cy="16" r="0.9" fill="#2E211D" />
      <path d="M6.5 17L2 18.5L6.5 19Z" fill="#C9A86A" />
      <g className="ps-flap">
        <path d="M18 17C14 6 20-1 31 1C27 5 25 11 26 17Z" fill="#B88576" stroke="#5E3B35" strokeWidth="0.6" />
        <path d="M20 14C19 9 22 5 27 4M23 15C22 10 25 7 29 6" fill="none" stroke="#5E3B35" strokeWidth="0.5" />
      </g>
    </svg>
  );
}

// Ikon garis 24x24.
const ICONS = {
  pin: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.500C19 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM16 3v4M8 3v4M3 11h18',
  copy: 'M9 9h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2V9zM5 15H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1',
  instagram: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M17.500 6.500h.01',
  mail: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3 7l9 6 9-6',
  gift: 'M3 8h18v4H3zM5 12h14v9H5zM12 8v13M12 8S10 3 7.500 4.500 9 8 12 8zM12 8s2-5 4.500-3.500S15 8 12 8z',
  chevron: 'M6 9l6 6 6-6',
};

export function Icon({ name, className = 'h-4 w-4' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  );
}
