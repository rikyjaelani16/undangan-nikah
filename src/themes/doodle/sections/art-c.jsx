// Coretan tangan untuk bagian acara, cerita, dan galeri.

const base = (className) => ({
  'aria-hidden': true,
  focusable: 'false',
  className: `pointer-events-none select-none ${className}`,
});

const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

// Kuntum bergerigi lima dengan pusaran di tengah.
const petals = (r) => {
  const at = (i, radius) => {
    const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
    return `${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`;
  };
  const arcs = [0, 1, 2, 3, 4].map(
    (i) => `C${at(i + 0.1, r * 1.3)} ${at(i + 0.9, r * 1.3)} ${at(i + 1, r * 0.78)}`
  );
  return `M${at(0, r * 0.78)}${arcs.join('')}Z`;
};

function Flower({ x, y, r, turn = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d={petals(r)} fill="#F1ECD9" />
      <path d={`M${r * 0.1} 0C${r * 0.1} ${-r * 0.3} ${-r * 0.35} ${-r * 0.2} ${-r * 0.3} ${r * 0.1}C${-r * 0.2} ${r * 0.5} ${r * 0.45} ${r * 0.35} ${r * 0.42} ${-r * 0.1}`} />
    </g>
  );
}

const LEAF = 'M0 0C3-7 11-8 15-3C11 3 4 4 0 0ZM2 0L11-2';

export function Bouquet({ className = '' }) {
  return (
    <svg viewBox="0 0 100 132" {...base(className)}>
      <g {...line} strokeWidth="1.800">
        {/* tangkai */}
        <path d="M30 50C40 62 47 70 50 80M48 40C50 56 50 68 50 80M74 34C68 54 58 68 52 80M80 52C72 64 60 72 52 80M55 60L51 80M14 12C24 30 34 54 48 78" />
        <path d="M48 88C44 100 38 112 30 122M50 89C48 102 46 114 44 126M52 89C53 102 55 114 56 124M54 88C60 100 66 108 74 118" />
        {/* daun */}
        {[
          [18, 18, 205],
          [19, 20, -35],
          [25, 32, 195],
          [27, 36, -25],
          [34, 26, -95],
          [60, 22, -80],
          [80, 34, -25],
          [20, 58, 160],
          [72, 58, 25],
          [42, 64, 150],
        ].map(([x, y, turn]) => (
          <path key={`${x}-${y}-${turn}`} d={LEAF} transform={`translate(${x} ${y}) rotate(${turn}) scale(0.8)`} />
        ))}
        <Flower x={48} y={29} r={13} />
        <Flower x={73} y={23} r={9.5} turn={20} />
        <Flower x={29} y={47} r={10} turn={-15} />
        <Flower x={56} y={51} r={10} turn={35} />
        <Flower x={79} y={47} r={10} turn={5} />
        {/* pita */}
        <path d="M46 82C36 70 22 72 24 80C26 89 40 87 46 84M54 82C64 70 79 71 77 80C75 89 60 87 54 84" fill="#F1ECD9" />
        <path d="M47 86C38 96 26 100 20 112C28 112 40 100 50 88M53 86C62 96 74 99 82 108C72 110 60 99 51 88" />
        <ellipse cx="50" cy="83" rx="4.5" ry="4" fill="#F1ECD9" />
      </g>
    </svg>
  );
}

export function Pin({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" {...base(className)}>
      <g {...line} strokeWidth="1.800">
        <path d="M12 21.500C8 17.500 4.500 13.500 4.500 9.800C4.500 5.600 7.800 2.600 12 2.500C16.300 2.500 19.500 5.700 19.500 9.900C19.500 13.600 16 17.600 12 21.500Z" />
        <circle cx="12" cy="9.800" r="2.800" />
      </g>
    </svg>
  );
}

export function Clock({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" {...base(className)}>
      <g {...line} strokeWidth="1.800">
        <path d="M12 2.500C17.500 2.400 21.600 6.800 21.500 12C21.500 17.500 17.200 21.600 12 21.500C6.600 21.500 2.400 17.300 2.500 12C2.600 6.600 6.800 2.600 12 2.500Z" />
        <path d="M12 6.800V12.200L15.600 14" />
      </g>
    </svg>
  );
}

export function SmallHeart({ className = '' }) {
  return (
    <svg viewBox="0 0 24 22" fill="currentColor" {...base(className)}>
      <path d="M12 21C6 16.500 1 12 1 7C1 3.500 3.500 1 6.800 1C9 1 11 2.200 12 4.200C13 2.200 15 1 17.200 1C20.500 1 23 3.500 23 7C23 12 18 16.500 12 21Z" />
    </svg>
  );
}

/** Kamera coretan untuk bingkai foto yang belum terisi. */
export function Camera({ className = '' }) {
  return (
    <svg viewBox="0 0 64 52" {...base(className)}>
      <g {...line} strokeWidth="2">
        <path d="M6 15C13 14 17 14 20 14C22 9 24 6 27 6C32 5 36 5 40 7C42 10 43 12 44 14C50 14 55 13 58 16C60 24 60 34 58 45C42 48 22 47 7 45C4 36 4 25 6 15Z" />
        <path d="M32 21C39 20.500 43 25 43 30.500C43 37 38 40.500 32 40.500C25 40.500 21 36 21 30C21.500 24 26 21 32 21ZM50 21L52 21" />
      </g>
    </svg>
  );
}
