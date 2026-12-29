// Coretan tambahan khusus layar TV; pelengkap art.jsx milik desain doodle. Semuanya hiasan.

const base = (className) => ({
  'aria-hidden': true,
  focusable: 'false',
  className: `pointer-events-none select-none ${className}`,
});

/** Garis tegak bergelombang pemisah panel; tebal garis tetap walau direntang. */
export function WavyRule({ className = '' }) {
  return (
    <svg viewBox="0 0 20 600" preserveAspectRatio="none" fill="none" {...base(className)}>
      <path
        d="M10 0C4 40 16 70 10 110C4 150 16 180 10 220C4 260 16 290 10 330C4 370 16 400 10 440C4 480 16 510 10 550C6 575 12 590 10 600"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Kode QR coretan tangan untuk ajakan menunjukkan undangan. */
export function QrDoodle({ className = '' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.400"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...base(className)}
    >
      <path d="M4 5C9 4 14 5 18 4C19 9 18 14 19 18C14 19 9 18 5 19C4 14 5 9 4 5Z" />
      <path d="M30 4C35 5 39 4 44 5C43 9 44 14 43 19C39 18 34 19 30 18C29 14 31 9 30 4Z" />
      <path d="M5 30C9 29 14 31 18 30C19 35 18 39 19 44C14 43 9 44 4 43C5 39 4 34 5 30Z" />
      <path d="M9 10L13 9.500L13.500 13.500L9.500 14ZM35 9.500L39 10L38.500 14L34.500 13.500ZM9.500 35L13.500 34.500L14 38.500L10 39Z" fill="currentColor" />
      <path d="M26 6V12M24 24H31M37 24H44M26 30V37M32 31L38 30L37 37M31 43H37M43 31V44M24 15V20" />
    </svg>
  );
}
