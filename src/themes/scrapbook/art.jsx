// Ilustrasi asli desain scrapbook: bunga kering, jepit kayu, merpati, amplop, daun.
// Semua dekoratif (aria-hidden), ukuran diatur lewat className.

const petals = (count, render) =>
  Array.from({ length: count }, (_, index) => render((360 / count) * index, index));

/** Bunga matahari kering: kelopak oker tak beraturan, tangkai melengkung. */
export function Sunflower({ className = '', stem = true }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 120" className={className} fill="none">
      {stem && (
        <>
          <path d="M40 58C42 78 38 96 44 118" stroke="#6E6A3E" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M42 86C52 78 62 78 68 82C60 90 50 92 42 88Z" fill="#7C7A48" />
          <path d="M41 100C32 94 22 95 16 99C24 105 34 105 41 102Z" fill="#8A8552" />
        </>
      )}
      <g transform="translate(40 40)">
        {petals(18, (angle, index) => (
          <ellipse
            key={angle}
            cx="0"
            cy={-21 - (index % 3)}
            rx={4.2 - (index % 2) * 0.8}
            ry={11 + (index % 4)}
            fill={index % 2 ? '#C98F3A' : '#B87A2C'}
            transform={`rotate(${angle + (index % 3) * 4})`}
          />
        ))}
        {petals(14, (angle, index) => (
          <ellipse
            key={`in-${angle}`}
            cx="0"
            cy="-17"
            rx="3.4"
            ry="8"
            fill={index % 2 ? '#D9A650' : '#A86A26'}
            transform={`rotate(${angle + 12})`}
          />
        ))}
        <circle r="13" fill="#4A2F1E" />
        <circle r="9.5" fill="#5E3D25" />
        {petals(12, (angle) => (
          <circle key={`s-${angle}`} cx="0" cy="-6" r="1.2" fill="#2E1D12" transform={`rotate(${angle})`} />
        ))}
        <circle r="3" fill="#3A2416" />
      </g>
    </svg>
  );
}

/** Aster putih kecil. */
export function Daisy({ className = '', stem = true }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 100" className={className} fill="none">
      {stem && (
        <>
          <path d="M30 40C28 60 33 78 28 98" stroke="#7B7F4A" strokeWidth="2" strokeLinecap="round" />
          <path d="M30 70C38 64 46 64 50 67C44 73 36 74 30 72Z" fill="#8C9058" />
        </>
      )}
      <g transform="translate(30 28)">
        {petals(16, (angle, index) => (
          <ellipse
            key={angle}
            cx="0"
            cy="-13"
            rx="3.4"
            ry="10"
            fill={index % 2 ? '#FBF8F1' : '#EFE8DA'}
            stroke="#D8CDB8"
            strokeWidth="0.6"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle r="6.5" fill="#D9A441" />
        <circle r="4" fill="#C58B2C" />
      </g>
    </svg>
  );
}

/** Ranting bunga kering (baby's breath, lavender, gandum) untuk menyembul dari bingkai. */
export function DriedSprig({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 70 140" className={className} fill="none" strokeLinecap="round">
      <path d="M36 138C34 104 30 70 20 30" stroke="#8B7355" strokeWidth="1.6" />
      <path d="M35 110C40 84 46 60 56 28" stroke="#8B7355" strokeWidth="1.4" />
      <path d="M33 92C26 76 18 66 8 56" stroke="#9A8466" strokeWidth="1.2" />
      {/* Lavender kering */}
      {[34, 26, 18, 10].map((y, index) => (
        <ellipse key={y} cx={20 - index * 1.6} cy={y + 2} rx="3.2" ry="5" fill="#9C7C8F" transform={`rotate(${-14 + index * 4} ${20 - index * 1.6} ${y})`} />
      ))}
      {/* Gandum */}
      {[30, 22, 14].map((y, index) => (
        <g key={y}>
          <ellipse cx={53 + index * 1.2} cy={y} rx="2.6" ry="5.2" fill="#C9A26B" transform={`rotate(-30 ${53 + index * 1.2} ${y})`} />
          <ellipse cx={59 + index * 1.2} cy={y + 3} rx="2.6" ry="5.2" fill="#B88F58" transform={`rotate(30 ${59 + index * 1.2} ${y + 3})`} />
        </g>
      ))}
      {/* Baby's breath */}
      {[
        [8, 54], [4, 48], [12, 47], [6, 60], [14, 58],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" fill="#F4EFE6" stroke="#CDBFA8" strokeWidth="0.6" />
      ))}
    </svg>
  );
}

/** Buket kecil bunga kering: matahari, aster, ranting. */
export function DriedBouquet({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" className={className} fill="none" strokeLinecap="round">
      <path d="M60 118C58 96 54 80 40 60M60 118C62 96 70 78 86 62M60 118C60 92 60 74 60 48" stroke="#8B7355" strokeWidth="1.6" />
      <g transform="translate(24 18) scale(0.6)">
        <Petals18 />
      </g>
      <g transform="translate(70 32) scale(0.42)">
        {petals(14, (angle) => (
          <ellipse key={angle} cx="0" cy="-13" rx="3.4" ry="10" fill="#FBF8F1" stroke="#D8CDB8" strokeWidth="0.8" transform={`rotate(${angle})`} />
        ))}
        <circle r="6" fill="#D9A441" />
      </g>
      {[[52, 30], [58, 24], [64, 30], [60, 38], [48, 40]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#9C7C8F" />
      ))}
      <ellipse cx="44" cy="80" rx="4" ry="12" fill="#8A8552" transform="rotate(-40 44 80)" />
      <ellipse cx="78" cy="82" rx="4" ry="12" fill="#7C7A48" transform="rotate(40 78 82)" />
    </svg>
  );
}

function Petals18() {
  return (
    <g transform="translate(40 40)">
      {petals(18, (angle, index) => (
        <ellipse
          key={angle}
          cx="0"
          cy={-21 - (index % 3)}
          rx="4"
          ry={11 + (index % 4)}
          fill={index % 2 ? '#C98F3A' : '#B87A2C'}
          transform={`rotate(${angle})`}
        />
      ))}
      <circle r="13" fill="#4A2F1E" />
      <circle r="9" fill="#5E3D25" />
    </g>
  );
}

/** Bunga kering tunggal yang menunduk (di atas sampul). */
export function DriedFlower({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 60" className={className} fill="none">
      <path d="M30 58C30 48 31 40 30 32" stroke="#8B7355" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M30 46C24 42 18 42 14 45C19 49 25 49 30 47Z" fill="#9A9160" />
      <g transform="translate(30 20)">
        {petals(10, (angle, index) => (
          <ellipse
            key={angle}
            cx="0"
            cy="-9"
            rx="4"
            ry="9"
            fill={index % 2 ? '#E8CFA0' : '#D9B67C'}
            transform={`rotate(${angle})`}
          />
        ))}
        <circle r="5.5" fill="#B5823E" />
        <circle r="3" fill="#8A5A2A" />
      </g>
    </svg>
  );
}

/** Jepitan kayu. */
export function Clothespin({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 18 50" className={className}>
      <rect x="2" y="0" width="14" height="50" rx="3" fill="#C89B6D" />
      <rect x="2" y="0" width="7" height="50" rx="3" fill="#D6AD80" />
      <path d="M9 2V48" stroke="#9E7449" strokeWidth="0.9" />
      <rect x="1" y="20" width="16" height="6" rx="2" fill="#A3A09A" />
      <rect x="1" y="21" width="16" height="1.6" fill="#D4D1CA" />
      <path d="M4 34H14M4 38H14" stroke="#B48659" strokeWidth="0.6" opacity="0.6" />
    </svg>
  );
}

/** Hati kecil. */
export function Heart({ className = '', filled = true }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 22" className={className}>
      <path
        d="M12 21C5 15.500 1 11.800 1 7.200 1 3.700 3.700 1 7 1c2.100 0 3.900 1.100 5 2.800C13.100 2.100 14.900 1 17 1c3.300 0 6 2.700 6 6.200 0 4.600-4 8.300-11 13.800Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 1.6}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Sepasang merpati dengan hati. */
export function Doves({ className = '' }) {
  const dove =
    'M8 26C14 18 26 16 34 20C38 14 44 12 48 14C52 15 54 18 52 20L57 21L52 23C50 28 44 32 34 32C24 33 14 32 4 35C8 31 9 29 8 26Z';
  const wing = 'M18 23C20 11 29 4 41 2C37 10 35 16 31 23Z';
  return (
    <svg aria-hidden="true" viewBox="0 0 130 60" className={className}>
      <g transform="translate(4 14)" stroke="#9C7A62" strokeWidth="1" strokeLinejoin="round">
        <path d={dove} fill="#FFFDF9" />
        <path d={wing} fill="#F3ECE2" />
        <circle cx="48.500" cy="17" r="1.100" fill="#4A3A30" stroke="none" />
      </g>
      <g transform="translate(126 14) scale(-1 1)" stroke="#9C7A62" strokeWidth="1" strokeLinejoin="round">
        <path d={dove} fill="#FFFDF9" />
        <path d={wing} fill="#F3ECE2" />
        <circle cx="48.500" cy="17" r="1.100" fill="#4A3A30" stroke="none" />
      </g>
      <path
        d="M65 18C60 14 57 11.500 57 8.500 57 6.300 58.700 4.500 60.800 4.500c1.800 0 3.100 1 4.200 2.400 1.100-1.400 2.400-2.400 4.200-2.400 2.100 0 3.800 1.800 3.800 4 0 3-3 5.500-8 9.500Z"
        fill="#C0605A"
      />
      <path d="M66 36C64 40 62 44 63 50M66 36C69 41 72 44 76 46" stroke="#9C7A62" strokeWidth="0.9" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Dua cincin. */
export function Rings({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 90 60" className={className} fill="none">
      <circle cx="34" cy="36" r="17" stroke="#C9A06A" strokeWidth="4" />
      <circle cx="34" cy="36" r="17" stroke="#E6C88F" strokeWidth="1.300" strokeDasharray="6 9" />
      <circle cx="56" cy="36" r="17" stroke="#B88F58" strokeWidth="4" />
      <path d="M50 12L56 5L62 12L56 19Z" fill="#EEF4F6" stroke="#9FB2BA" strokeWidth="1" />
      <path d="M50 12H62M56 5V19" stroke="#C3D2D8" strokeWidth="0.6" />
      <path d="M14 10l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill="#D9B67C" />
      <path d="M76 6l1.500 3 3 1.500-3 1.500-1.500 3-1.500-3-3-1.500 3-1.500Z" fill="#D9B67C" />
    </svg>
  );
}

/** Amplop berisi surat cinta. */
export function Envelope({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 140 120" className={className}>
      <path d="M22 48L70 14L118 48V106H22Z" fill="#C79A7E" />
      <rect x="32" y="24" width="76" height="62" rx="3" fill="#FFFDF8" stroke="#E2D6C6" />
      <path d="M44 40H96M44 49H90M44 58H84" stroke="#D8C7B4" strokeWidth="2.400" strokeLinecap="round" />
      <path
        d="M70 80C64 75 60 72 60 68 60 65.500 62 63.500 64.500 63.500 66.700 63.500 68.200 64.700 70 66.500 71.800 64.700 73.300 63.500 75.500 63.500 78 63.500 80 65.500 80 68 80 72 76 75 70 80Z"
        fill="#C0605A"
      />
      <path d="M22 48L70 82L118 48V106H22Z" fill="#DDB79C" />
      <path d="M22 106L62 74M118 106L78 74" stroke="#C79A7E" strokeWidth="1.400" />
      <path d="M22 106L70 70L118 106Z" fill="#E7C6AD" />
      <circle cx="70" cy="86" r="9" fill="#A9483F" />
      <path d="M70 90.500C67 88 65.500 86.600 65.500 84.800 65.500 83.600 66.400 82.700 67.600 82.700 68.600 82.700 69.300 83.300 70 84.100 70.700 83.300 71.400 82.700 72.400 82.700 73.600 82.700 74.500 83.600 74.500 84.800 74.500 86.600 73 88 70 90.500Z" fill="#E9B7A8" />
      <g fill="#C0605A" opacity="0.85">
        <path d="M24 22c-3-2.500-5-4-5-6a2.500 2.500 0 0 1 5-1 2.500 2.500 0 0 1 5 1c0 2-2 3.500-5 6Z" />
        <path d="M120 18c-2.400-2-4-3.200-4-4.800a2 2 0 0 1 4-.8 2 2 0 0 1 4 .8c0 1.600-1.600 2.800-4 4.800Z" />
        <path d="M108 6c-1.800-1.500-3-2.400-3-3.600a1.500 1.500 0 0 1 3-.6 1.500 1.500 0 0 1 3 .6c0 1.200-1.200 2.100-3 3.600Z" />
      </g>
    </svg>
  );
}

/** Rangkaian daun tropis untuk bayangan (diburamkan lewat CSS). */
export function LeafShadow({ className = '' }) {
  // Satu pelepah: tulang daun + daun-daun sempit di kedua sisi.
  const frond = (key, transform) => (
    <g key={key} transform={transform}>
      <path d="M0 0C60 40 140 70 260 90" stroke="currentColor" strokeWidth="5" fill="none" />
      {Array.from({ length: 11 }, (_, index) => {
        const t = (index + 1) / 12;
        const x = 260 * t;
        const y = 90 * t * t + 10 * t;
        const length = 120 - index * 7;
        return (
          <g key={index} transform={`translate(${x} ${y})`}>
            <path d={`M0 0C${length * 0.3} -26 ${length * 0.7} -34 ${length} -30C${length * 0.6} -16 ${length * 0.3} -6 0 0Z`} transform="rotate(-42)" />
            <path d={`M0 0C${length * 0.3} 26 ${length * 0.7} 34 ${length} 30C${length * 0.6} 16 ${length * 0.3} 6 0 0Z`} transform="rotate(48)" />
          </g>
        );
      })}
    </g>
  );

  return (
    <svg aria-hidden="true" viewBox="0 0 500 1000" preserveAspectRatio="xMidYMid slice" className={className} fill="currentColor">
      {frond('a', 'translate(-40 -30) rotate(18)')}
      {frond('b', 'translate(540 220) rotate(160)')}
      {frond('c', 'translate(-60 560) rotate(-12)')}
      {frond('d', 'translate(560 820) rotate(200)')}
      {/* Daun monstera lebar */}
      <path d="M420 -20C520 40 540 160 470 240C420 200 380 150 360 90C380 60 400 20 420 -20Z" />
      <path d="M40 1040C-30 960 -20 860 60 820C90 870 110 930 100 990Z" />
    </svg>
  );
}

/** Coretan kuas untuk latar label tanggal. */
export function BrushStroke({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 300 60" preserveAspectRatio="none" className={className} fill="currentColor">
      <path d="M8 16C40 9 70 13 100 10C150 6 196 12 240 8C264 7 284 9 295 14L288 21L298 27L289 33L297 40C280 50 250 47 214 50C162 54 112 48 66 52C42 53 22 51 9 47L15 41L3 35L12 29L2 23Z" />
      <path d="M0 30H14M286 24H300M2 41H18M284 44H298" stroke="currentColor" strokeWidth="1.500" opacity="0.6" />
      <path d="M30 12C80 8 140 11 190 8" stroke="currentColor" strokeWidth="2" opacity="0.5" fill="none" />
    </svg>
  );
}

/* ---------- Ikon garis 24x24 ---------- */

function Icon({ className = '', children, strokeWidth = 1.7 }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export const PinIcon = ({ className }) => (
  <Icon className={className}>
    <path d="M12 21s7-6.100 7-11.500A7 7 0 0 0 5 9.500C5 14.900 12 21 12 21Z" />
    <circle cx="12" cy="9.500" r="2.500" />
  </Icon>
);

export const CalendarIcon = ({ className }) => (
  <Icon className={className}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 11h18M8 15h2M14 15h2" />
  </Icon>
);

export const ClockIcon = ({ className }) => (
  <Icon className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icon>
);

export const CopyIcon = ({ className }) => (
  <Icon className={className}>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
  </Icon>
);

export const GiftIcon = ({ className }) => (
  <Icon className={className}>
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M12 8v13M19 12v9H5v-9M7.500 8a2.500 2.500 0 0 1 0-5C11 3 12 8 12 8s1-5 4.500-5a2.500 2.500 0 0 1 0 5" />
  </Icon>
);

export const MailIcon = ({ className }) => (
  <Icon className={className}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </Icon>
);

export const ChevronIcon = ({ className }) => (
  <Icon className={className}>
    <path d="M6 9l6 6 6-6" />
  </Icon>
);

export const InstagramIcon = ({ className }) => (
  <Icon className={className}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.500" cy="6.500" r="0.600" fill="currentColor" />
  </Icon>
);

export const CameraIcon = ({ className }) => (
  <Icon className={className} strokeWidth={1.4}>
    <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
    <circle cx="12" cy="13.500" r="3.500" />
  </Icon>
);

export const SendIcon = ({ className }) => (
  <Icon className={className}>
    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4Z" />
  </Icon>
);
