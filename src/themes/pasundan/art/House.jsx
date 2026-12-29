// Rumah panggung Sunda beratap julang ngapak dengan cagak gunting (kayu bersilang) di bubungan.
// Digambar di dalam viewBox 400x800 milik lanskap; pusat rumah di x = 200.

const WOOD = '#A67C45';
const WOOD_DARK = '#5E4630';
const WOOD_LIGHT = '#C9A86A';

const POSTS = [124, 160, 240, 276];

function Railing({ from, to }) {
  const count = Math.floor((to - from) / 6);
  return (
    <g>
      {Array.from({ length: count + 1 }, (_, index) => (
        <path key={index} d={`M${from + index * 6} 627V644`} stroke="#8A6A3A" strokeWidth="1.2" />
      ))}
      <rect x={from - 2} y="623" width={to - from + 4} height="4" fill={WOOD_LIGHT} stroke={WOOD_DARK} strokeWidth="0.5" />
    </g>
  );
}

function Window({ x }) {
  return (
    <g>
      <rect x={x} y="598" width="20" height="22" fill="#5A4332" stroke={WOOD_DARK} strokeWidth="0.8" />
      {[4, 8, 12, 16].map((dx) => (
        <path key={dx} d={`M${x + dx} 598V620`} stroke="#E4CF9E" strokeWidth="0.9" />
      ))}
      <rect x={x - 2} y="595" width="24" height="3" fill={WOOD_LIGHT} />
    </g>
  );
}

export default function House({ id }) {
  // Papan pengisi segitiga depan (tampian).
  const planks = [];
  for (let y = 526; y < 588; y += 7) {
    const half = ((y - 520) / 68) * 74;
    planks.push(<path key={y} d={`M${200 - half} ${y}H${200 + half}`} stroke="#B48F55" strokeWidth="0.6" />);
  }
  const steps = [1, 2, 3, 4, 5].map((t) => {
    const y = 654 + t * 12;
    const spread = (t * 12 * 8) / 62;
    return <path key={t} d={`M${184 - spread} ${y}H${216 + spread}`} stroke={WOOD_LIGHT} strokeWidth="3" />;
  });

  return (
    <g>
      <ellipse cx="204" cy="714" rx="112" ry="9" fill="#4A3A33" opacity="0.14" />

      {/* Tiang dan umpak batu. */}
      <rect x="118" y="652" width="164" height="54" fill="#4A3A33" opacity="0.13" />
      {POSTS.map((x) => (
        <g key={x}>
          <rect x={x - 3} y="652" width="6" height="52" fill={WOOD} stroke={WOOD_DARK} strokeWidth="0.6" />
          <path d={`M${x - 8} 714L${x - 6} 702H${x + 6}L${x + 8} 714Z`} fill="#CFC3B0" stroke={WOOD_DARK} strokeWidth="0.6" />
        </g>
      ))}

      {/* Sisi samping: atap memanjang ke belakang memberi kesan kedalaman. */}
      <path d="M278 588L304 578V638L278 644Z" fill={`url(#${id}-bilik)`} stroke={WOOD_DARK} strokeWidth="0.6" />
      <path d="M278 588L304 578V638L278 644Z" fill="#4A3A33" opacity="0.18" />
      <path d="M200 488L238 476L338 584L306 594Z" fill={`url(#${id}-thatch)`} stroke={WOOD_DARK} strokeWidth="0.7" />
      <path d="M200 488L238 476L338 584L306 594Z" fill="#4A3A33" opacity="0.2" />

      {/* Lantai dan dinding bilik. */}
      <rect x="106" y="644" width="190" height="10" fill="#B8925A" stroke={WOOD_DARK} strokeWidth="0.7" />
      <rect x="122" y="588" width="156" height="56" fill={`url(#${id}-bilik)`} stroke={WOOD_DARK} strokeWidth="0.8" />
      {[122, 160, 240, 278].map((x) => (
        <rect key={x} x={x - 2} y="586" width="4" height="58" fill={WOOD} stroke={WOOD_DARK} strokeWidth="0.4" />
      ))}
      <Window x={133} />
      <Window x={247} />

      {/* Pintu terbuka. */}
      <rect x="184" y="596" width="32" height="48" fill={WOOD} stroke={WOOD_DARK} strokeWidth="0.6" />
      <rect x="188" y="600" width="24" height="44" fill="#3E2E24" />
      <path d="M188 600L180 604V644L188 644Z" fill="#D8BE85" stroke={WOOD_DARK} strokeWidth="0.5" />
      <path d="M212 600L220 604V644L212 644Z" fill="#D8BE85" stroke={WOOD_DARK} strokeWidth="0.5" />

      <Railing from={110} to={178} />
      <Railing from={222} to={290} />

      {/* Tangga ke tanah. */}
      <path d="M184 654L176 716M216 654L224 716" stroke="#8A6A3A" strokeWidth="3" strokeLinecap="round" />
      {steps}

      {/* Segitiga depan dan atap. */}
      <path d="M200 516L124 590H276Z" fill="#DCC48F" />
      {planks}
      <path d="M190 572L200 548L210 572Z" fill="#5A4332" stroke={WOOD_DARK} strokeWidth="0.6" />
      <path d="M195 572V560M200 572V552M205 572V560" stroke="#E4CF9E" strokeWidth="0.8" />

      <path d="M104 584L56 608L64 617L118 597Z" fill={`url(#${id}-thatch)`} stroke={WOOD_DARK} strokeWidth="0.7" />
      <path d="M296 584L344 608L336 617L282 597Z" fill={`url(#${id}-thatch)`} stroke={WOOD_DARK} strokeWidth="0.7" />
      <path d="M200 486L92 593L118 597L200 512Z" fill={`url(#${id}-thatch)`} stroke={WOOD_DARK} strokeWidth="0.8" />
      <path d="M200 486L308 593L282 597L200 512Z" fill={`url(#${id}-thatch)`} stroke={WOOD_DARK} strokeWidth="0.8" />
      <path d="M118 597L200 514L282 597" fill="none" stroke="#4A3A33" strokeWidth="2.5" opacity="0.35" />
      <path d="M96 590L200 490L304 590" fill="none" stroke="#E4CF9E" strokeWidth="0.8" opacity="0.8" />

      {/* Cagak gunting di depan dan belakang bubungan. */}
      <g strokeLinecap="round">
        <path d="M231 486L243 468M241 486L229 468" stroke={WOOD_DARK} strokeWidth="2.2" />
        <path d="M190 500L211 471M210 500L189 471" stroke={WOOD_DARK} strokeWidth="3.2" />
        <path d="M191 498L210 472M209 498L190 472" stroke={WOOD_LIGHT} strokeWidth="0.9" />
      </g>
    </g>
  );
}
