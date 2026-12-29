import { useId } from 'react';
import { Bloom, Bud, Jasmine, Leaf, Lily, Sprig } from '../../../themes/pasundan/art/Flora';
import { CloudGlyph } from '../../../themes/pasundan/art/Motifs';
import { COLORS, curtainTile, faintCloudTile, tumpalBandTile, tumpalVerticalTile } from '../../../themes/pasundan/art/patterns';
import ToileScene from '../../../themes/pasundan/art/Scene';
import { isPremium, safeColor, textOn } from '../../shared';

const BAND_TILE = tumpalBandTile(COLORS.maroon, COLORS.sage, COLORS.cream);
const ARCH_TILE = curtainTile('#E9C9A0', COLORS.maroon);
const SIDE_BAND_TILE = tumpalVerticalTile('#EDE6CF', '#5E7C5A');

/** Pita segitiga tumpal mendatar. */
export function Band({ className = '', flip = false }) {
  return (
    <div
      aria-hidden="true"
      className={`pstv-band pointer-events-none ${flip ? 'rotate-180' : ''} ${className}`}
      style={{ backgroundImage: BAND_TILE }}
    />
  );
}

/** Pita tumpal tegak di tepi panel samping, seperti tepi tirai undangan. */
export function SideBand({ className = '' }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      <div className="absolute inset-y-0 left-0 w-[1.15vw]" style={{ backgroundImage: SIDE_BAND_TILE, backgroundSize: '1.15vw 1.15vw' }} />
      <div className="absolute inset-y-0 left-[1.15vw] w-[0.16vw] bg-[#C9A86A]/80" />
    </div>
  );
}

/** Gapura berbingkai batik marun berisi lanskap toile undangan (rumah, curug, merak, lili). */
export function ArchScene({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`pstv-arch relative p-[0.42vw] shadow-[0_1.6vw_2.6vw_-1.4vw_rgba(74,58,51,0.75)] ${className}`}
      style={{ backgroundImage: ARCH_TILE, backgroundSize: '6vw 6vw' }}
    >
      <div className="pstv-arch h-full p-[0.18vw]" style={{ background: COLORS.gold }}>
        <div className="pstv-arch relative h-full overflow-hidden">
          <ToileScene />
          <div className="pstv-arch pointer-events-none absolute inset-[0.4vw] z-20 border border-[#F8F1E4]/70" />
        </div>
      </div>
    </div>
  );
}

/** Segitiga tumpal batik dengan untaian melati menjuntai, untuk sudut atas panggung. */
export function JasmineCorner({ className = '', mirror = false }) {
  const id = `pstv${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg aria-hidden="true" viewBox="0 0 200 250" className={`pointer-events-none ${className}`}>
      <defs>
        <pattern id={`${id}-batik`} width="42" height="30" patternUnits="userSpaceOnUse">
          <rect width="42" height="30" fill={COLORS.maroon} />
          <CloudGlyph x={2} y={2} scale={0.22} fg="#F3EEE2" bg={COLORS.maroon} />
          <CloudGlyph x={22} y={17} scale={0.18} fg="#E9C9A0" bg={COLORS.maroon} flip />
          <circle cx="34" cy="7" r="1.3" fill="#F3EEE2" />
          <circle cx="10" cy="24" r="1.3" fill="#F3EEE2" />
        </pattern>
      </defs>
      <g transform={mirror ? 'translate(200 0) scale(-1 1)' : undefined}>
        <path d="M-30 0H180L75 118Z" fill={COLORS.sage} />
        <path d="M-18 0H166L75 102Z" fill={`url(#${id}-batik)`} />
        <path d="M-4 4H152L75 90Z" fill="none" stroke="#E9C9A0" strokeWidth="0.9" />
        <g className="ps-swing" style={{ transformOrigin: '75px 100px' }}>
          <Jasmine x={75} y={104} length={120} />
          <Jasmine x={58} y={84} length={80} scale={0.85} />
          <Jasmine x={92} y={84} length={92} scale={0.85} />
        </g>
        <g className="ps-sway" style={{ transformOrigin: '0px 120px' }}>
          <Leaf x={4} y={118} rotate={70} scale={1.1} fill="#557553" />
          <Leaf x={0} y={140} rotate={110} scale={1} />
          <Sprig x={20} y={132} rotate={60} scale={1.1} />
          <Bloom x={44} y={150} scale={0.6} rotate={10} />
          <Lily x={22} y={118} scale={0.78} rotate={8} />
          <Bud x={42} y={126} rotate={60} scale={0.7} />
        </g>
      </g>
    </svg>
  );
}

/** Rangkaian bunga kecil di kaki panggung (versi landai FlowerBed undangan). */
export function FlowerSpray({ className = '', mirror = false }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 110" className={`pointer-events-none ${className}`}>
      <g transform={mirror ? 'translate(160 0) scale(-1 1)' : undefined}>
        <g className="ps-sway" style={{ transformOrigin: '20px 110px' }}>
          <Leaf x={14} y={110} rotate={-24} scale={1.2} fill="#557553" />
          <Leaf x={34} y={110} rotate={10} scale={1.3} />
          <Leaf x={70} y={110} rotate={40} scale={1} fill="#86A27E" />
          <Bud x={58} y={104} rotate={20} scale={1} />
          <Sprig x={92} y={108} rotate={50} scale={1} />
          <Lily x={34} y={60} scale={0.95} rotate={-10} />
          <Bloom x={74} y={78} scale={0.85} rotate={14} />
          <Bloom x={10} y={88} scale={0.6} color="#D98A98" inner="#EDB7BF" edge="#A85567" />
        </g>
      </g>
    </svg>
  );
}

/** Sudut bingkai: garis marun-emas dan awan mega mendung kecil (seperti BatikFrame undangan). */
function FrameCorner({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 60" className={`absolute h-[3.6vw] w-[3.6vw] ${className}`}>
      <path d="M2 40V2H40" fill="none" stroke={COLORS.maroon} strokeWidth="1.4" />
      <path d="M8 34V8H34" fill="none" stroke={COLORS.gold} strokeWidth="0.9" />
      <CloudGlyph x={10} y={8} scale={0.3} fg={COLORS.maroon} bg={COLORS.paper} />
      <path d="M2 2l6 6" stroke={COLORS.maroon} strokeWidth="1.2" />
      <circle cx="44" cy="2" r="1.8" fill={COLORS.maroon} />
      <circle cx="2" cy="44" r="1.8" fill={COLORS.maroon} />
    </svg>
  );
}

const CARD_WATERMARK = faintCloudTile(COLORS.maroon, 0.05);

/** Kartu berbingkai ganda; tamu istimewa mendapat tepi batik marun dan cahaya emas. */
export function CardFrame({ premium = false, children }) {
  const frame = (
    <div className={`pstv-card relative ${premium ? '' : 'border border-[#7A2E3A]/45'} p-[0.5vw]`} style={{ backgroundImage: CARD_WATERMARK, backgroundSize: '14vw auto' }}>
      <div className="relative border border-[#C9A86A]/80 px-[2.8vw] pb-[2.6vw] pt-[2.2vw]">{children}</div>
      <FrameCorner className="-left-[0.3vw] -top-[0.3vw]" />
      <FrameCorner className="-right-[0.3vw] -top-[0.3vw] rotate-90" />
      <FrameCorner className="-bottom-[0.3vw] -right-[0.3vw] rotate-180" />
      <FrameCorner className="-bottom-[0.3vw] -left-[0.3vw] -rotate-90" />
    </div>
  );
  if (!premium) return <div className="relative max-w-full">{frame}</div>;
  return (
    <div className="pstv-card-premium relative max-w-full p-[0.55vw]" style={{ backgroundImage: ARCH_TILE, backgroundSize: '6vw 6vw' }}>
      <div className="bg-[#C9A86A] p-[0.16vw]">{frame}</div>
    </div>
  );
}

/** Lencana kategori dalam warna kategori; VIP/VVIP berkilau dan bercahaya. */
export function CategoryBadge({ name, color, size = 'large', onDark = false }) {
  const hex = safeColor(color, COLORS.maroon);
  const premium = isPremium(name);
  const large = size === 'large';
  const ink = textOn(hex, COLORS.ink, '#FBF7EE');
  const ring = onDark ? 'rgba(243,230,208,0.75)' : 'rgba(251,247,238,0.6)';
  return (
    <span className="relative inline-flex shrink-0">
      {premium && large && (
        <span
          className="tv-glow absolute -inset-[1.4vw] rounded-full blur-[1.4vw]"
          style={{ background: `radial-gradient(closest-side, ${hex}AA, transparent)` }}
          aria-hidden="true"
        />
      )}
      <span
        className={`pstv-badge relative overflow-hidden rounded-full ${
          large ? 'px-[2.6vw] py-[0.75vw] text-[1.5vw] tracking-[0.38em]' : 'px-[0.75vw] py-[0.2vw] text-[0.72vw] tracking-[0.2em]'
        }`}
        style={{
          backgroundColor: hex,
          color: ink,
          boxShadow: large
            ? `inset 0 0 0 0.08vw ${ring}, inset 0 0 0 0.24vw ${hex}, inset 0 0 0 0.3vw ${ring}${
                premium ? `, 0 0 0 0.22vw #FBF7EE, 0 0 0 0.38vw ${COLORS.gold}, 0 0.6vw 2.4vw ${hex}88` : `, 0 0.5vw 1.4vw -0.3vw ${hex}66`
              }`
            : `inset 0 0 0 0.06vw ${ring}${onDark ? ', 0 0 0 0.08vw rgba(233,201,160,0.7)' : ''}`,
        }}
      >
        {premium && large && <span className="tv-shimmer absolute inset-0" aria-hidden="true" />}
        <span className={`relative ${large ? 'pl-[0.38em]' : 'pl-[0.2em]'}`}>{name}</span>
      </span>
    </span>
  );
}

const PETALS = [
  { left: '12%', delay: '-3s', dur: '19s', drift: '6vw', size: 1 },
  { left: '30%', delay: '-11s', dur: '23s', drift: '-4vw', size: 0.75 },
  { left: '51%', delay: '-6s', dur: '21s', drift: '5vw', size: 0.9 },
  { left: '70%', delay: '-15s', dur: '25s', drift: '-5vw', size: 0.7 },
  { left: '88%', delay: '-1s', dur: '20s', drift: '-3vw', size: 0.85 },
];

/** Kelopak mawar jatuh perlahan; disembunyikan tema bila gerak dikurangi. */
export function Petals() {
  return (
    <div aria-hidden="true" className="ps-petals pstv-petals pointer-events-none absolute inset-0 overflow-hidden">
      {PETALS.map((petal) => (
        <span
          key={petal.left}
          className="ps-petal absolute -top-[2vw]"
          style={{ left: petal.left, '--drift': petal.drift, animationDuration: petal.dur, animationDelay: petal.delay }}
        >
          <svg viewBox="0 0 12 16" style={{ width: `${petal.size}vw`, height: `${petal.size * 1.3}vw` }}>
            <path d="M6 0C11 4 12 11 6 16C0 11 1 4 6 0Z" fill="#C9677A" opacity="0.85" />
            <path d="M6 2V14" stroke="#7A2E3A" strokeWidth="0.5" opacity="0.5" />
          </svg>
        </span>
      ))}
    </div>
  );
}
