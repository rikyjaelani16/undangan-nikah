// Coretan tangan buatan sendiri yang dipakai di beberapa bagian.
// Semuanya dekoratif; ukuran dan warna diatur lewat className.

const base = (className) => ({
  'aria-hidden': true,
  focusable: 'false',
  className: `pointer-events-none select-none ${className}`,
});

const HEART = 'M20 34C9 26 3 20 3 13C3 8 7 4 11.500 4C15.500 4 19 7 20 11C21 7 25 4 29 4C33.500 4 37 8 37 13C37 20 31 27 20 34Z';

function Scribble({ transform }) {
  return (
    <g transform={transform}>
      <path d={HEART} fill="currentColor" />
      <path d="M7 17L18 7M9 23L28 7M15 28L33 13M22 31L31 23" stroke="#F1ECD9" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d={HEART} fill="none" stroke="currentColor" strokeWidth="2.500" />
    </g>
  );
}

/** Tiga hati arsir. */
export function Hearts({ className = '' }) {
  return (
    <svg viewBox="0 0 80 72" {...base(`text-marun ${className}`)}>
      <Scribble transform="translate(2 4) rotate(-12 20 20) scale(0.9)" />
      <Scribble transform="translate(42 0) rotate(14 20 20) scale(0.8)" />
      <Scribble transform="translate(24 32) rotate(2 20 20) scale(0.95)" />
    </svg>
  );
}

/** Hati garis tunggal. */
export function HeartLine({ className = '' }) {
  return (
    <svg viewBox="0 0 40 38" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" {...base(className)}>
      <path d="M21 34C10 27 3 20 3 12.500C3 7 7 3 11.500 4C16 5 19 8 20 12C22 6 27 2 32 4C37 6 39 11 36 17C33 24 27 29 19 35" />
    </svg>
  );
}

/** Garis keriting pemisah bagian. */
export function Squiggle({ className = '' }) {
  return (
    <svg viewBox="0 0 320 36" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...base(`text-zaitun ${className}`)}>
      <path d="M4 16C22 34 46 28 66 18C82 10 92 2 98 8C104 15 88 24 86 16C88 8 116 16 142 22C170 29 196 20 212 12C224 6 232 8 228 16C224 24 212 18 218 12C232 2 252 22 274 24C292 25 306 20 316 12" />
    </svg>
  );
}

export function Sparkles({ className = '' }) {
  return (
    <svg viewBox="0 0 60 70" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinejoin="round" {...base(`text-marun ${className}`)}>
      <path d="M38 4Q40 16 50 19Q40 22 38 34Q36 22 26 19Q36 16 38 4Z" />
      <path d="M14 28Q15 37 23 39Q15 41 14 50Q13 41 5 39Q13 37 14 28Z" />
      <path d="M36 46Q37 54 44 56Q37 58 36 66Q35 58 28 56Q35 54 36 46Z" />
    </svg>
  );
}

export function Daisy({ className = '' }) {
  return (
    <svg viewBox="-24 -24 48 48" fill="none" stroke="currentColor" strokeWidth="1.800" {...base(`text-marun ${className}`)}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <path key={angle} transform={`rotate(${angle})`} d="M-4-6C-12-18-2-24 3-20C10-16 8-9 4-5" />
      ))}
      <circle r="5" />
    </svg>
  );
}

/** Judul bagian bergaya tulisan tangan. */
export function Title({ children, className = '' }) {
  return (
    <h2 className={`text-[1.9rem] font-bold leading-tight tracking-[0.06em] text-marun ${className}`}>
      {children}
    </h2>
  );
}
