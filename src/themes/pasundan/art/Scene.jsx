import { useId } from 'react';
import { CloudGlyph, Sparrow } from './Motifs';
import { Bloom, Bud, Jasmine, Leaf, Lily, Sprig } from './Flora';
import House from './House';
import Peacock from './Peacock';

// Semua lapisan memakai viewBox 400x800 dan dijangkar ke bawah, sehingga tetap sejajar di layar apa pun.
const BOX = { viewBox: '0 0 400 800', preserveAspectRatio: 'xMidYMax slice' };
const LINE = '#8E4A58';
const ROSE = '#D8A6B0';

function Defs({ id }) {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6F1E6" />
          <stop offset="0.42" stopColor="#F3E6E0" />
          <stop offset="0.62" stopColor="#F1E2DA" />
          <stop offset="1" stopColor="#EFE5D2" />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#F8EDE6" />
          <stop offset="0.7" stopColor="#F1DCD8" />
          <stop offset="1" stopColor="#F1DCD8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-fall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFDF8" />
          <stop offset="1" stopColor="#F4ECE6" />
        </linearGradient>
        <pattern id={`${id}-hatch`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <path d="M0 0V4" stroke={LINE} strokeWidth="0.55" />
        </pattern>
        <pattern id={`${id}-hatch-fine`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)">
          <path d="M0 0V3" stroke="#6B5440" strokeWidth="0.35" />
        </pattern>
        <pattern id={`${id}-rice`} width="7" height="6" patternUnits="userSpaceOnUse">
          <path d="M1 6L2 2M4 6L4 1.5M6 6L5.4 2.6" stroke="#A88549" strokeWidth="0.45" />
        </pattern>
        <pattern id={`${id}-bilik`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#E9D7A9" />
          <path d="M0 0L3 3M3 3L6 0M0 6L3 3M3 3L6 6" stroke="#B48F55" strokeWidth="0.55" />
        </pattern>
        <pattern id={`${id}-thatch`} width="3" height="7" patternUnits="userSpaceOnUse">
          <rect width="3" height="7" fill="#C9A86A" />
          <path d="M1 0V5M2.4 2V7" stroke="#8A6A3A" strokeWidth="0.5" />
        </pattern>
        <pattern id={`${id}-batik`} width="42" height="30" patternUnits="userSpaceOnUse">
          <rect width="42" height="30" fill="#7A2E3A" />
          <CloudGlyph x={2} y={2} scale={0.22} fg="#F3EEE2" bg="#7A2E3A" />
          <CloudGlyph x={22} y={17} scale={0.18} fg="#E9C9A0" bg="#7A2E3A" flip />
          <circle cx="34" cy="7" r="1.3" fill="#F3EEE2" />
          <circle cx="10" cy="24" r="1.3" fill="#F3EEE2" />
        </pattern>
        <filter id={`${id}-soft`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
    </svg>
  );
}

function Tree({ x, y, s = 1, id }) {
  const blobs = [
    [0, -22, 12],
    [-11, -13, 9],
    [11, -13, 10],
    [-5, -32, 9],
    [8, -30, 8],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0C-1-6 1-10 0-14" stroke={LINE} strokeWidth="1.6" fill="none" />
      {blobs.map(([cx, cy, r]) => (
        <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={r} fill="#CE97A3" stroke={LINE} strokeWidth="0.6" />
      ))}
      {blobs.slice(1, 3).map(([cx, cy, r]) => (
        <circle key={`h${cx}${cy}`} cx={cx + 2} cy={cy + 2} r={r - 2} fill={`url(#${id}-hatch)`} opacity="0.7" />
      ))}
    </g>
  );
}

function Palm({ x, y, s = 1, lean = 0 }) {
  const top = [lean, -42];
  const fronds = [-150, -115, -70, -30, 10, 200];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M0 0Q${lean * 0.3} -22 ${top[0]} ${top[1]}`} stroke={LINE} strokeWidth="1.8" fill="none" />
      <path d={`M-1-6h2M-1-14h2M-1-22h2M0-30h2`} stroke="#F3E6E0" strokeWidth="0.6" />
      {fronds.map((angle) => (
        <path
          key={angle}
          d="M0 0C6-5 14-5 22 2C14-1 7-1 0 0Z"
          transform={`translate(${top[0]} ${top[1]}) rotate(${angle})`}
          fill="#B97482"
          stroke={LINE}
          strokeWidth="0.5"
        />
      ))}
    </g>
  );
}

function Sky({ id }) {
  return (
    <svg aria-hidden="true" {...BOX} className="absolute inset-0 h-full w-full">
      <rect y="-400" width="400" height="1200" fill={`url(#${id}-sky)`} />
      <circle cx="284" cy="300" r="70" fill={`url(#${id}-sun)`} />
      <g fill="none" stroke="#E2C4C4" strokeWidth="0.6" opacity="0.8">
        <circle cx="284" cy="300" r="34" />
        <circle cx="284" cy="300" r="44" />
      </g>
      {/* Awan mega mendung samar di langit. */}
      <g opacity="0.3">
        <CloudGlyph x={18} y={208} scale={0.5} fg="#C98896" bg="#F4E9E2" />
        <CloudGlyph x={300} y={176} scale={0.42} fg="#C98896" bg="#F4E9E2" flip />
      </g>
      <path
        d="M0 340C30 326 52 318 84 322C116 300 140 296 170 306C200 296 226 290 256 300C290 292 330 300 360 312C378 316 392 318 400 320V420H0Z"
        fill="#EBD5D3"
        opacity="0.7"
      />
    </svg>
  );
}

function Mountains({ id }) {
  const range =
    'M0 410V356C22 344 40 322 62 316C78 312 88 326 100 322C118 300 138 274 160 272C178 270 186 292 200 296C214 284 232 254 256 252C280 250 292 280 310 286C330 274 352 266 372 276C386 284 394 294 400 298V410Z';
  return (
    <svg aria-hidden="true" {...BOX} className="ps-layer ps-in ps-land absolute inset-0 h-full w-full" style={{ '--d': 3, '--delay': '0.1s' }}>
      <path d={range} fill="#E4C4C7" stroke={LINE} strokeWidth="0.7" />
      <path d={range} fill={`url(#${id}-hatch)`} opacity="0.35" />
      <g fill="none" stroke={LINE} strokeWidth="0.55" opacity="0.7">
        <path d="M160 272C168 292 166 318 178 340M168 282C176 300 182 316 196 330" />
        <path d="M256 252C262 278 252 302 266 332M262 262C272 284 276 300 290 320" />
        <path d="M62 316C70 332 66 352 78 370M372 276C366 296 374 314 366 334" />
      </g>
      <path
        d="M0 410V380C40 366 70 376 110 362C150 350 190 368 230 356C270 344 320 360 360 350C380 346 392 350 400 352V410Z"
        fill="#DDB3BA"
        stroke={LINE}
        strokeWidth="0.6"
      />
    </svg>
  );
}

function Cliffs({ id }) {
  return (
    <svg aria-hidden="true" {...BOX} className="ps-layer ps-in ps-land absolute inset-0 h-full w-full" style={{ '--d': 6, '--delay': '0.25s' }}>
      {/* Tebing kanan kecil dengan curug. */}
      <path d="M298 424C310 406 330 400 346 406C360 398 380 400 400 404V530H306C304 488 300 456 298 424Z" fill={ROSE} stroke={LINE} strokeWidth="0.7" />
      <path d="M298 424C310 406 330 400 346 406C360 398 380 400 400 404V530H306C304 488 300 456 298 424Z" fill={`url(#${id}-hatch)`} opacity="0.45" />
      <path d="M353 404C358 401 364 401 369 404L375 504C366 510 356 510 349 504Z" fill={`url(#${id}-fall)`} stroke="#D2B5BA" strokeWidth="0.6" />
      <g className="ps-water" stroke="#C7A9AF" strokeWidth="0.9">
        <path d="M357 406V502" strokeDasharray="14 10" />
        <path d="M362 406V502" strokeDasharray="12 12" />
        <path d="M367 406V502" strokeDasharray="7 17" />
      </g>
      <g fill="none" stroke={LINE} strokeWidth="0.55" opacity="0.8">
        <path d="M304 450C318 444 334 452 350 446M372 444C384 440 392 446 400 442M306 490C322 482 336 492 350 486" />
      </g>
      <Tree x={318} y={408} s={0.8} id={id} />
      <Tree x={388} y={404} s={0.9} id={id} />
      <Palm x={302} y={424} s={0.75} lean={-6} />

      {/* Tebing kiri dan curug utama. */}
      <path d="M0 600V352C10 344 22 348 30 340C40 330 52 334 60 338C66 341 70 344 74 348L76 420C74 450 78 480 84 504L60 600Z" fill={ROSE} stroke={LINE} strokeWidth="0.7" />
      <path d="M100 346C108 330 122 324 134 330C146 322 160 326 168 338C176 350 178 366 172 384C180 404 178 432 172 458C168 480 160 500 150 514L104 508C100 480 98 420 100 346Z" fill={ROSE} stroke={LINE} strokeWidth="0.7" />
      <g fill={`url(#${id}-hatch)`} opacity="0.5">
        <path d="M0 600V352C10 344 22 348 30 340C40 330 52 334 60 338L76 420C74 450 78 480 84 504L60 600Z" />
        <path d="M130 340C146 332 160 330 170 350C178 380 178 440 160 500L140 504Z" />
      </g>
      <g fill="none" stroke={LINE} strokeWidth="0.6" opacity="0.85">
        <path d="M6 380C20 376 40 384 62 378M4 420C24 414 44 424 72 416M2 470C20 462 46 474 76 466M8 520C26 512 46 524 72 516" />
        <path d="M108 370C126 362 148 372 168 366M106 410C128 402 150 414 174 406M108 452C128 446 150 456 170 448M112 490C130 484 146 494 160 488" />
        <path d="M30 360L26 400L34 440M146 336L140 380L148 420" />
      </g>

      <path d="M72 348C80 340 96 340 102 346C104 400 104 460 110 508C98 518 76 518 66 508C72 460 72 400 72 348Z" fill={`url(#${id}-fall)`} stroke="#D2B5BA" strokeWidth="0.6" />
      <path d="M71 349C80 343 96 343 103 347" fill="none" stroke="#B87683" strokeWidth="1.2" />
      <path d="M75 352C75 410 74 460 70 506M99 352C100 410 101 460 106 506" fill="none" stroke="#C9AEB3" strokeWidth="0.7" />
      <g className="ps-water" fill="none" stroke="#C7A9AF" strokeWidth="1.1" strokeLinecap="round">
        <path d="M79 350C79 410 78 460 76 510" strokeDasharray="16 8" />
        <path d="M85 348C85 410 85 460 84 512" strokeDasharray="10 14" />
        <path d="M90 348V512" strokeDasharray="18 6" />
        <path d="M95 348C95 410 96 460 98 512" strokeDasharray="13 11" />
        <path d="M100 350C100 410 101 460 104 510" strokeDasharray="9 15" />
      </g>
      <g filter={`url(#${id}-soft)`} fill="#FFFDF8">
        <ellipse cx="92" cy="510" rx="38" ry="12" />
        <ellipse cx="62" cy="518" rx="22" ry="8" opacity="0.8" />
        <ellipse cx="124" cy="516" rx="24" ry="8" opacity="0.8" />
        <ellipse cx="362" cy="506" rx="18" ry="6" />
      </g>

      <Tree x={22} y={348} s={0.9} id={id} />
      <Tree x={52} y={340} s={1.1} id={id} />
      <Tree x={124} y={332} s={1} id={id} />
      <Tree x={160} y={336} s={0.75} id={id} />
      <Palm x={140} y={334} s={0.9} lean={7} />
      <Palm x={36} y={344} s={0.8} lean={-6} />
    </svg>
  );
}

const TERRACES = [472, 494, 518, 546, 576, 610, 646];
const TERRACE_FILLS = ['#EEDDAE', '#DCD3A0', '#EBD8A6', '#E1CA94', '#D8D19F', '#E2CC97', '#E8D3A1'];

function Field({ id }) {
  const curve = (y, k) =>
    `M0 ${y}C100 ${y - 9 + k * 2} 200 ${y + 9} 300 ${y - 4}C340 ${y - 9} 370 ${y} 400 ${y - 6}`;

  return (
    <svg aria-hidden="true" {...BOX} className="ps-layer ps-in ps-land absolute inset-0 h-full w-full" style={{ '--d': 9, '--delay': '0.4s' }}>
      {TERRACES.map((y, k) => (
        <g key={y}>
          <path d={`${curve(y, k)}V800H0Z`} fill={TERRACE_FILLS[k]} />
          <path d={`${curve(y, k)}V800H0Z`} fill={`url(#${id}-rice)`} opacity="0.8" />
          <path d={curve(y, k)} fill="none" stroke="#9C7A42" strokeWidth="1" />
          <path d={curve(y + 2, k)} fill="none" stroke="#F5EAC8" strokeWidth="0.8" opacity="0.8" />
        </g>
      ))}

      {/* Aliran air dari curug melintasi sawah. */}
      <path d="M94 508C104 528 138 536 146 554C154 574 122 586 128 608C134 630 176 642 170 680" fill="none" stroke="#C3AE94" strokeWidth="11" strokeLinecap="round" />
      <path d="M94 508C104 528 138 536 146 554C154 574 122 586 128 608C134 630 176 642 170 680" fill="none" stroke="#F6F1E8" strokeWidth="8" strokeLinecap="round" />
      <path d="M100 520C110 532 128 540 136 552M134 596C130 610 140 624 156 634" fill="none" stroke="#DCCFC4" strokeWidth="0.8" />

      {/* Saung kecil di kejauhan. */}
      {[
        [252, 478, 1],
        [300, 486, 0.8],
        [52, 528, 0.9],
      ].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M-10 1L0-9L10 1Z" fill={`url(#${id}-thatch)`} stroke="#7A5A34" strokeWidth="0.5" />
          <rect x="-7" y="1" width="14" height="6" fill="#EAD8AA" stroke="#7A5A34" strokeWidth="0.5" />
          <path d="M-5 7V11M5 7V11" stroke="#7A5A34" strokeWidth="0.7" />
        </g>
      ))}

      <Tree x={352} y={474} s={0.9} id={id} />
      <Tree x={374} y={470} s={1.05} id={id} />
      <Palm x={226} y={474} s={0.9} lean={-5} />
      <Palm x={262} y={470} s={1.15} lean={6} />
      <Palm x={384} y={474} s={0.85} lean={-6} />
    </svg>
  );
}

function Homestead({ id }) {
  return (
    <svg aria-hidden="true" {...BOX} className="ps-layer ps-in ps-land absolute inset-0 h-full w-full" style={{ '--d': 14, '--delay': '0.6s' }}>
      <path d="M0 690C80 676 160 688 220 682C300 674 350 686 400 680V800H0Z" fill="#E9DEC4" />
      <path d="M0 690C80 676 160 688 220 682C300 674 350 686 400 680V800H0Z" fill={`url(#${id}-hatch-fine)`} opacity="0.25" />
      {/* Semak di samping rumah. */}
      {[
        [92, 664, 1],
        [306, 664, 1.1],
        [334, 652, 0.9],
        [70, 650, 0.8],
      ].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          {[
            [0, 0, 14],
            [-14, 6, 10],
            [14, 5, 11],
            [-4, -10, 10],
            [8, -8, 9],
          ].map(([cx, cy, r]) => (
            <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={r} fill="#D59CA8" stroke={LINE} strokeWidth="0.6" />
          ))}
          <circle cx="4" cy="4" r="10" fill={`url(#${id}-hatch)`} opacity="0.6" />
        </g>
      ))}
      <Leaf x={322} y={700} rotate={-30} scale={0.9} fill="#86A27E" />
      <Leaf x={326} y={700} rotate={10} scale={1.1} fill="#6E8F6A" />
      <Leaf x={330} y={700} rotate={44} scale={0.8} fill="#86A27E" />
      <House id={id} />
      <Peacock />
    </svg>
  );
}

/** Segitiga tumpal batik dan untaian melati di sudut atas (kiri; kanan dicerminkan). */
function TopCorner({ id, className = '', style, mirror = false }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 250" className={className} style={style}>
      <g transform={mirror ? 'translate(200 0) scale(-1 1)' : undefined}>
      <path d="M-30 0H180L75 118Z" fill="#6E8F6A" />
      <path d="M-30 0H180L75 118Z" fill="none" stroke="#F3EEE2" strokeWidth="1" strokeDasharray="1.5 3" transform="translate(75 40) scale(0.92) translate(-75 -40)" />
      <path d="M-18 0H166L75 102Z" fill={`url(#${id}-batik)`} />
      <path d="M-4 4H152L75 90Z" fill="none" stroke="#E9C9A0" strokeWidth="0.9" />
      <g className="ps-swing" style={{ transformOrigin: '75px 100px' }}>
        <Jasmine x={75} y={104} length={92} />
        <Jasmine x={58} y={84} length={64} scale={0.85} />
        <Jasmine x={92} y={84} length={70} scale={0.85} />
      </g>
      <g className="ps-sway" style={{ transformOrigin: '0px 120px' }}>
        <Leaf x={4} y={118} rotate={70} scale={1.1} fill="#557553" />
        <Leaf x={0} y={140} rotate={110} scale={1} />
        <Leaf x={8} y={180} rotate={60} scale={0.8} fill="#86A27E" />
        <Sprig x={20} y={132} rotate={60} scale={1.1} />
        <Bloom x={48} y={156} scale={0.6} rotate={10} />
        <Lily x={22} y={120} scale={0.78} rotate={8} />
        <Lily x={14} y={196} scale={0.55} rotate={-20} />
        <Bud x={44} y={130} rotate={60} scale={0.7} />
      </g>
      </g>
    </svg>
  );
}

/** Hamparan bunga di kaki sampul. */
function FlowerBed({ className = '', style }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 190" preserveAspectRatio="xMidYMax meet" className={className} style={style}>
      <path d="M0 190V150C40 140 80 162 120 150C160 138 200 160 240 152C290 140 340 160 400 140V190Z" fill="#4F6B4C" />
      <g className="ps-sway" style={{ transformOrigin: '70px 190px' }}>
        <Leaf x={20} y={190} rotate={-30} scale={1.5} fill="#557553" />
        <Leaf x={40} y={190} rotate={8} scale={1.6} />
        <Leaf x={90} y={190} rotate={-12} scale={1.2} fill="#86A27E" />
        <Leaf x={120} y={190} rotate={34} scale={1.3} fill="#557553" />
        <Bud x={78} y={170} rotate={-14} scale={1.1} />
        <Bud x={10} y={160} rotate={-34} scale={0.9} color="#A33A4C" />
        <Lily x={44} y={112} scale={1.15} rotate={-10} />
        <Bloom x={110} y={142} scale={1.05} rotate={12} />
        <Sprig x={146} y={176} rotate={20} scale={1.2} />
        <Bloom x={14} y={166} scale={0.75} color="#D98A98" inner="#EDB7BF" edge="#A85567" />
      </g>
      <g className="ps-sway" style={{ transformOrigin: '200px 190px', animationDelay: '-2s' }}>
        <Leaf x={170} y={190} rotate={-26} scale={1.2} />
        <Leaf x={226} y={190} rotate={22} scale={1.25} fill="#557553" />
        <Bud x={200} y={168} rotate={6} scale={1.2} color="#A33A4C" />
        <Bloom x={176} y={170} scale={0.85} rotate={-8} color="#D98A98" inner="#EDB7BF" edge="#A85567" />
        <Lily x={226} y={158} scale={0.9} rotate={14} />
      </g>
      <g className="ps-sway" style={{ transformOrigin: '330px 190px', animationDelay: '-4s' }}>
        <Leaf x={300} y={190} rotate={-34} scale={1.3} fill="#557553" />
        <Leaf x={350} y={190} rotate={-6} scale={1.6} />
        <Leaf x={390} y={190} rotate={30} scale={1.4} fill="#86A27E" />
        <Sprig x={262} y={176} rotate={-20} scale={1.1} />
        <Bud x={330} y={170} rotate={18} scale={1.1} />
        <Bloom x={286} y={152} scale={1} rotate={-16} />
        <Lily x={356} y={108} scale={1.2} rotate={18} />
        <Bloom x={388} y={164} scale={0.75} color="#D98A98" inner="#EDB7BF" edge="#A85567" />
      </g>
    </svg>
  );
}

const PETALS = [
  { left: '8%', delay: '0s', dur: '13s', drift: '40px', size: 12 },
  { left: '22%', delay: '-4s', dur: '16s', drift: '-30px', size: 9 },
  { left: '37%', delay: '-9s', dur: '14s', drift: '50px', size: 11 },
  { left: '52%', delay: '-2s', dur: '18s', drift: '-40px', size: 8 },
  { left: '66%', delay: '-11s', dur: '15s', drift: '36px', size: 12 },
  { left: '80%', delay: '-6s', dur: '17s', drift: '-26px', size: 10 },
  { left: '92%', delay: '-13s', dur: '14s', drift: '-50px', size: 9 },
];

function Petals() {
  return (
    <div aria-hidden="true" className="ps-petals pointer-events-none absolute inset-0 overflow-hidden">
      {PETALS.map((petal) => (
        <span
          key={petal.left}
          className="ps-petal absolute -top-6"
          style={{ left: petal.left, '--drift': petal.drift, animationDuration: petal.dur, animationDelay: petal.delay }}
        >
          <svg viewBox="0 0 12 16" width={petal.size} height={petal.size * 1.3}>
            <path d="M6 0C11 4 12 11 6 16C0 11 1 4 6 0Z" fill="#C9677A" opacity="0.85" />
            <path d="M6 2V14" stroke="#7A2E3A" strokeWidth="0.5" opacity="0.5" />
          </svg>
        </span>
      ))}
    </div>
  );
}

function FarBirds() {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 40" className="ps-drift absolute left-[52%] top-[24%] w-[26%]">
      <g fill="none" stroke="#8E4A58" strokeWidth="1.1" strokeLinecap="round">
        <path d="M10 20q5-6 10 0q5-6 10 0" />
        <path d="M48 10q4-5 8 0q4-5 8 0" />
        <path d="M80 26q3-4 6 0q3-4 6 0" />
        <path d="M100 12q2.500-3 5 0q2.500-3 5 0" />
      </g>
    </svg>
  );
}

/**
 * Lanskap toile Pasundan berlapis: gunung, curug, sawah, rumah julang ngapak, merak, dan bunga.
 * `play` memulai animasi masuk; `children` ditaruh di atas lanskap (teks).
 */
export default function ToileScene({ play = true, className = '', sceneRef, children, petals = true }) {
  const id = `ps${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <div ref={sceneRef} className={`ps-scene ${play ? 'ps-play' : ''} absolute inset-0 overflow-hidden ${className}`}>
      <Defs id={id} />
      <Sky id={id} />
      <Mountains id={id} />
      <Cliffs id={id} />
      <div aria-hidden="true" className="ps-mist ps-mist-a" />
      <Field id={id} />
      <div aria-hidden="true" className="ps-mist ps-mist-b" />
      <Homestead id={id} />
      <FarBirds />

      <TopCorner
        id={id}
        className="ps-layer ps-in ps-from-top absolute -left-[3%] top-0 w-[50%] max-w-[260px]"
        style={{ '--d': 18, '--delay': '0.9s' }}
      />
      <TopCorner
        id={id}
        mirror
        className="ps-layer ps-in ps-from-top absolute -right-[3%] top-0 w-[50%] max-w-[260px]"
        style={{ '--d': 18, '--delay': '1s' }}
      />

      <div className="ps-in absolute left-[6%] top-[36%] w-[13%] max-w-[64px]" style={{ '--delay': '1.6s' }}>
        <Sparrow className="ps-hover block w-full" />
      </div>
      <div className="ps-in absolute right-[7%] top-[31%] w-[11%] max-w-[56px]" style={{ '--delay': '1.8s' }}>
        <div className="-scale-x-100">
          <Sparrow className="ps-hover block w-full" style={{ animationDelay: '-3s' }} />
        </div>
      </div>

      <FlowerBed
        className="ps-layer ps-in ps-from-bottom absolute -bottom-[1%] left-0 w-full"
        style={{ '--d': 22, '--delay': '1.1s' }}
      />
      {petals && <Petals />}

      {children}
    </div>
  );
}
