import { COLORS, curtainTile, scallopTile, tumpalVerticalTile } from './patterns';
import { CloudGlyph } from './Motifs';

// Lipatan kain: garis terang-gelap bergantian di atas motif.
const FOLDS =
  'repeating-linear-gradient(90deg, rgba(0,0,0,0.10) 0, rgba(0,0,0,0) 9%, rgba(255,255,255,0.06) 16%, rgba(0,0,0,0) 24%)';

const SAGE_TILE = curtainTile('#EDE6CF', COLORS.sage);
const MAROON_TILE = curtainTile('#EBD9C4', COLORS.maroon);
const EDGE_TILE = scallopTile(COLORS.maroon, '#EBD9C4');
const BAND_TILE = tumpalVerticalTile('#EDE6CF', '#5E7C5A');

/** Tirai batik mega mendung dua warna. `closed` menutup; tanpa itu kedua panel bergeser keluar. */
export default function Curtain({ closed, initials, date }) {
  return (
    <div aria-hidden="true" className={`ps-curtain ${closed ? '' : 'ps-curtain-open'}`}>
      <div className="ps-panel ps-panel-left" style={{ backgroundImage: `${FOLDS}, ${SAGE_TILE}` }}>
        <div className="absolute inset-y-0 left-0 w-[22px]" style={{ backgroundImage: BAND_TILE }} />
        <div className="absolute inset-y-0 left-[22px] w-[3px] bg-[#C9A86A]/70" />
      </div>
      <div className="ps-panel ps-panel-right" style={{ backgroundImage: `${FOLDS}, ${MAROON_TILE}` }}>
        <div className="absolute inset-y-0 -left-[33px] w-[34px]" style={{ backgroundImage: EDGE_TILE }} />
        <div className="absolute inset-y-0 right-0 w-[3px] bg-[#C9A86A]/60" />
      </div>

      <div className="ps-medallion">
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
          <circle cx="100" cy="100" r="96" fill={COLORS.cream} stroke={COLORS.gold} strokeWidth="2" />
          <circle cx="100" cy="100" r="88" fill="none" stroke={COLORS.maroon} strokeWidth="1" />
          <circle cx="100" cy="100" r="84" fill="none" stroke={COLORS.maroon} strokeWidth="0.6" strokeDasharray="2 4" />
          {[0, 90, 180, 270].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 100 100)`}>
              <path d="M100 4L106 14L100 22L94 14Z" fill={COLORS.maroon} />
            </g>
          ))}
          <CloudGlyph x={68} y={22} scale={0.64} fg={COLORS.sage} bg={COLORS.cream} />
          <CloudGlyph x={68} y={150} scale={0.64} fg={COLORS.sage} bg={COLORS.cream} flip />
        </svg>
        <div className="relative flex h-full flex-col items-center justify-center">
          <p className="ps-script text-[2.6rem] leading-none text-[#7A2E3A]">{initials}</p>
          {date && <p className="mt-1 font-sans text-[0.62rem] tracking-[0.3em] text-[#4A3A33]">{date}</p>}
        </div>
      </div>
    </div>
  );
}
