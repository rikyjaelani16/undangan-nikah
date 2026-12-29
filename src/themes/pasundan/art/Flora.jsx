// Potongan bunga untuk disusun di dalam <svg>. Semua berpusat di (0, 0).

const LILY_PETAL = 'M0 0C7-9 8-27 0-42C-8-27-7-9 0 0Z';
const FLOWER_PETAL = 'M0 0C11-5 17-19 9-26C4-31-4-31-9-26C-17-19-11-5 0 0Z';
const LEAF ='M0 0C9-14 10-40 0-62C-10-40-9-14 0 0Z';

/** Lili putih enam kelopak, dilihat dari atas. */
export function Lily({ x = 0, y = 0, scale = 1, rotate = 0, tint = '#E9C3C8' }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {[0, 60, 120, 180, 240, 300].map((angle, index) => (
        <g key={angle} transform={`rotate(${angle + (index % 2 ? 0 : 8)})`}>
          <path d={LILY_PETAL} fill="#FFFDF8" stroke="#BFAEA2" strokeWidth="0.8" />
          <path d="M0-3C1-14 1-26 0-36" fill="none" stroke={tint} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M-2-8l-1-6M2-10l1-6" stroke={tint} strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
        </g>
      ))}
      {[15, 75, 135, 195, 255, 315].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d="M0 0L0-15" stroke="#8C9E6E" strokeWidth="0.8" />
          <ellipse cx="0" cy="-16" rx="1.4" ry="3" fill="#A0553E" />
        </g>
      ))}
      <circle r="3" fill="#D8E0B8" />
    </g>
  );
}

/** Bunga merah/merah muda lima kelopak berlapis. */
export function Bloom({ x = 0, y = 0, scale = 1, rotate = 0, color = '#A33A4C', inner = '#C9677A', edge = '#6E2232' }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <path key={angle} d={FLOWER_PETAL} transform={`rotate(${angle})`} fill={color} stroke={edge} strokeWidth="0.8" />
      ))}
      {[36, 108, 180, 252, 324].map((angle) => (
        <path key={angle} d={FLOWER_PETAL} transform={`rotate(${angle}) scale(0.62)`} fill={inner} stroke={edge} strokeWidth="0.9" />
      ))}
      {[0, 72, 144, 216, 288].map((angle) => (
        <path key={`v${angle}`} d="M0-4L0-17" transform={`rotate(${angle})`} stroke={edge} strokeWidth="0.6" opacity="0.6" />
      ))}
      <circle r="4.2" fill="#E3C27A" stroke={edge} strokeWidth="0.6" />
      <circle r="1.6" fill={edge} />
    </g>
  );
}

/** Daun runcing dengan tulang daun. */
export function Leaf({ x = 0, y = 0, scale = 1, rotate = 0, fill = '#6E8F6A', vein = '#DDE6CF' }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path d={LEAF} fill={fill} stroke="#3F5A3D" strokeWidth="0.6" />
      <path d="M0-2C1-20 1-40 0-58" fill="none" stroke={vein} strokeWidth="0.8" opacity="0.7" />
      <path d="M0-16l5-6M0-28l5-6M0-40l4-5M0-22l-5-6M0-34l-5-6" stroke={vein} strokeWidth="0.5" opacity="0.5" />
    </g>
  );
}

/** Kuncup lonjong di ujung tangkai. */
export function Bud({ x = 0, y = 0, scale = 1, rotate = 0, color = '#C9677A' }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path d="M0 0C-1-10 1-20 0-28" fill="none" stroke="#4F6B4C" strokeWidth="1.2" />
      <path d="M0-26C-6-30-6-40 0-46C6-40 6-30 0-26Z" fill={color} stroke="#6E2232" strokeWidth="0.6" />
      <path d="M0-26C-4-28-6-32-5-35M0-26C4-28 6-32 5-35" fill="none" stroke="#4F6B4C" strokeWidth="1" />
    </g>
  );
}

/** Untaian melati (roncean) yang menjuntai, panjang `length`. */
export function Jasmine({ x = 0, y = 0, length = 90, scale = 1 }) {
  const beads = Math.floor(length / 7);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={`M0 0L0 ${length}`} stroke="#7E9A72" strokeWidth="0.6" />
      {Array.from({ length: beads }, (_, index) => (
        <g key={index} transform={`translate(${index % 2 ? 1.2 : -1.2} ${index * 7 + 4})`}>
          <ellipse rx="3.4" ry="4.2" fill="#FFFDF8" stroke="#C9BBAE" strokeWidth="0.6" />
          <path d="M-1.6-1.5L1.6 1.5M1.6-1.5L-1.6 1.5" stroke="#E6DCCF" strokeWidth="0.5" />
        </g>
      ))}
      <path d={`M0 ${length}l-3 8M0 ${length}l3 8M0 ${length}l0 10`} stroke="#A33A4C" strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
}

/** Ranting bunga kecil (melati bintang) untuk pengisi. */
export function Sprig({ x = 0, y = 0, scale = 1, rotate = 0, color = '#FFFDF8' }) {
  const tips = [
    [-10, -30],
    [6, -38],
    [16, -24],
    [-2, -48],
  ];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {tips.map(([tx, ty]) => (
        <path key={`${tx}${ty}`} d={`M0 0Q${tx / 2} ${ty / 2 + 4} ${tx} ${ty}`} fill="none" stroke="#4F6B4C" strokeWidth="0.8" />
      ))}
      {tips.map(([tx, ty]) => (
        <g key={`f${tx}${ty}`} transform={`translate(${tx} ${ty})`}>
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse key={angle} cy="-2.6" rx="1.6" ry="2.8" transform={`rotate(${angle})`} fill={color} stroke="#C9BBAE" strokeWidth="0.4" />
          ))}
          <circle r="0.9" fill="#C9A86A" />
        </g>
      ))}
    </g>
  );
}
