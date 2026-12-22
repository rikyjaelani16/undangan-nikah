// Gambar coretan untuk kalender, amplop, dan bingkai mempelai. Buatan sendiri, murni hiasan.

const decorative = (className) => ({
  'aria-hidden': true,
  focusable: 'false',
  className: `pointer-events-none select-none ${className}`,
});

/** Hati penuh penanda hari di kalender. */
export function DayHeart({ className = '' }) {
  return (
    <svg viewBox="0 0 40 38" fill="currentColor" {...decorative(className)}>
      <path d="M20 37C9 29 1 21.500 1 12.500C1 6 5.500 1.500 11 1.500C15 1.500 18.500 4 20 7.500C21.500 4 25 1.500 29 1.500C34.500 1.500 39 6 39 12.500C39 21.500 31 29 20 37Z" />
    </svg>
  );
}

/**
 * Amplop terbuka. Kertasnya bagian dari gambar; teks ditumpangkan pemanggil.
 * `tall` menaikkan kertas agar muat pesan yang lebih panjang.
 */
export function Envelope({ tall = false, className = '' }) {
  return (
    <svg viewBox="0 0 420 410" {...decorative(className)}>
      <g strokeLinejoin="round" strokeLinecap="round">
        {/* Tutup dan bagian dalam */}
        <path
          d="M12 152Q12 130 30 119L194 17Q209 8 224 17L390 119Q408 130 408 152V372H12Z"
          fill="#6B2A34"
          stroke="#8B3A44"
          strokeWidth="7"
        />
        {/* Kertas */}
        <path
          d={tall ? 'M54 42L368 46L366 330H52Z' : 'M68 74L380 85L374 330H62Z'}
          fill="#F1ECD9"
          stroke="#8B3A44"
          strokeWidth="6"
        />
        {/* Kantong depan */}
        <path
          d="M12 146L181 262Q209 232 239 261L408 146V368Q408 394 381 393L37 389Q12 388 12 364Z"
          fill="#8B3A44"
          stroke="#7A2F3A"
          strokeWidth="6"
        />
        <path
          d="M24 374L181 264M394 377L239 263"
          fill="none"
          stroke="#74303A"
          strokeWidth="4"
        />
      </g>
    </svg>
  );
}

const CX = 100;
const CY = 132;

// Titik pada elips; `angle` dalam radian.
const onEllipse = (rx, ry, angle) => [CX + rx * Math.cos(angle), CY + ry * Math.sin(angle)];

const fixed = (point) => point.map((value) => value.toFixed(1)).join(' ');

function scallop(rx, ry, bulge, count, phase = 0) {
  const step = (Math.PI * 2) / count;
  let path = `M${fixed(onEllipse(rx, ry, phase))}`;
  for (let i = 0; i < count; i += 1) {
    const start = phase + i * step;
    const control = onEllipse(rx + bulge, ry + bulge, start + step / 2);
    path += `Q${fixed(control)} ${fixed(onEllipse(rx, ry, start + step))}`;
  }
  return `${path}Z`;
}

const OUTER = scallop(89, 121, 9, 22);
const INNER = scallop(87, 119, 6, 22, Math.PI / 22);

// Simpul renda di atas, bawah, keempat serong, dan sisi.
const KNOTS = [-90, 90, -37, -143, 37, 143, 0, 180].map((degrees) => {
  const angle = (degrees * Math.PI) / 180;
  const [x, y] = onEllipse(85, 117, angle);
  // Arah keluar elips, supaya simpulnya menempel mengikuti lengkungan.
  const turn = (Math.atan2(Math.sin(angle) / 117, Math.cos(angle) / 85) * 180) / Math.PI + 90;
  const small = degrees === 0 || degrees === 180;
  return { degrees, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${small ? 0.65 : 1})` };
});

export function LaceFrame({ className = '' }) {
  return (
    <svg
      viewBox="0 0 200 264"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      {...decorative(className)}
    >
      <path d={OUTER} strokeWidth="1.700" />
      <path d={INNER} strokeWidth="1" opacity="0.75" />
      {KNOTS.map(({ degrees, transform }) => (
        <g key={degrees} transform={transform} strokeWidth="1.500">
          <path d="M0 2C-5-6-17-7-16 1C-15 8-6 6 0 2C6 6 15 8 16 1C17-7 5-6 0 2" />
          <path d="M-4 1C-8-3-12-2-11 1.500M4 1C8-3 12-2 11 1.500M-3 6C-5 10-9 10-10 8M3 6C5 10 9 10 10 8" />
          <circle cy="-3" r="3.200" />
        </g>
      ))}
    </svg>
  );
}

export function InstagramIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.800" {...decorative(className)}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.300" cy="6.700" r="0.800" fill="currentColor" />
    </svg>
  );
}
