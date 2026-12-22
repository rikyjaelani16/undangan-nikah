// Coretan untuk bagian ucapan dan hadiah. Semuanya dekoratif.

const base = (className) => ({
  'aria-hidden': true,
  focusable: 'false',
  className: `pointer-events-none select-none ${className}`,
});

/** Kotak kado berpita, digambar dengan garis. */
export function GiftDoodle({ className = '' }) {
  return (
    <svg viewBox="0 0 110 112" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...base(className)}>
      <g transform="rotate(-19 55 68)">
        <path d="M27 49C45 47 66 50 84 48C83 63 86 78 83 95C65 97 45 94 28 96C29 80 26 64 27 49Z" />
        <path d="M23 39C44 37 68 40 88 37C89 41 88 46 89 50C68 52 43 49 22 52C23 48 22 43 23 39Z" />
        <path d="M50 40C49 58 51 77 50 95M61 39C62 57 60 77 61 95M28 72C46 70 66 74 83 71M42 51V95M71 50C72 65 70 80 71 95" strokeWidth="1.500" />
      </g>
      <path d="M50 33C40 20 22 17 18 26C15 35 34 39 50 35M55 32C60 17 78 8 85 16C91 25 73 34 56 35" />
      <path d="M48 32C39 26 29 24 26 28M58 30C64 23 73 18 79 20" strokeWidth="1.500" />
      <path d="M49 30C54 28 60 31 58 36C55 40 48 39 49 30Z" />
      <path d="M49 38C42 46 36 50 27 52C31 54 32 57 31 61C39 55 47 49 54 39M57 38C66 43 73 45 83 43C80 47 81 50 84 53C74 52 63 47 54 40" />
    </svg>
  );
}

export function CopyIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" {...base(className)}>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v1" />
    </svg>
  );
}

export function Chevron({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" {...base(className)}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}
