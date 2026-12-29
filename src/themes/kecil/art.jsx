// Coretan untuk desain "Masa Kecil". Semuanya digambar sendiri dan dekoratif;
// ukuran dan warna diatur lewat className.

const base = (className) => ({
  'aria-hidden': true,
  focusable: 'false',
  className: `pointer-events-none select-none ${className}`,
});

const line = (width) => ({
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: width,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
});

const HEART = 'M20 36C9 27 2 20 2 12C2 6 6 2 11 2C16 2 19 5 20 10C22 5 25 2 30 2C35 2 38 6 38 12C38 20 31 27 20 36Z';

export function Heart({ className = '', outline = false }) {
  return (
    <svg viewBox="0 0 40 38" {...base(className)}>
      {outline ? (
        <path
          {...line(2)}
          d="M21 35C10 27 3 20 3 12C3 6 7 3 11 3C16 4 19 7 20 13C22 6 27 2 32 3C37 5 39 11 36 17C33 24 27 30 19 36"
        />
      ) : (
        <path d={HEART} fill="currentColor" />
      )}
    </svg>
  );
}

function Scribble({ transform }) {
  return (
    <g transform={transform}>
      <path d={HEART} fill="currentColor" stroke="currentColor" strokeWidth="2.5" />
      <path d="M8 17L18 7M10 23L29 6M15 28L34 11M21 31L33 20" {...line(1.4)} stroke="#e7dfcc" />
    </g>
  );
}

/** Tiga hati arsir di samping pengantin. */
export function HeartTrio({ className = '' }) {
  return (
    <svg viewBox="0 0 64 84" {...base(className)}>
      <Scribble transform="translate(30 2) rotate(14 20 20) scale(0.78)" />
      <Scribble transform="translate(2 26) rotate(-16 20 20) scale(0.74)" />
      <Scribble transform="translate(21 58) rotate(-4 20 20) scale(0.6)" />
    </svg>
  );
}

function Branch() {
  return (
    <>
      <path d="M134 25C112 38 78 17 4 32" />
      {[
        [120, 28, -1], [104, 28, 1], [88, 25, -1], [72, 25, 1], [56, 26, -1], [40, 28, 1], [24, 30, -1],
      ].map(([x, y, side]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d={side < 0 ? 'M0 0C-3-9-9-15-15-17C-15-9-9-2 0 0Z' : 'M0 0C-5 8-12 12-18 12C-15 5-8 0 0 0Z'} />
          <path d={side < 0 ? 'M0 0C3-7 2-13-1-18C-6-12-4-5 0 0Z' : 'M0 0C1 7-2 12-6 16C-8 10-5 4 0 0Z'} />
        </g>
      ))}
      <circle cx="4" cy="32" r="2" fill="currentColor" />
    </>
  );
}

/** Ranting dengan sepasang cincin di tengah. */
export function RingBranch({ className = '' }) {
  return (
    <svg viewBox="0 0 350 60" {...line(1.8)} {...base(className)}>
      <Branch />
      <g transform="translate(350 0) scale(-1 1)">
        <Branch />
      </g>
      <g transform="rotate(38 163 30)">
        <ellipse cx="163" cy="30" rx="18" ry="24" />
        <ellipse cx="166" cy="30" rx="14" ry="20" />
      </g>
      <g transform="rotate(-20 190 28)">
        <ellipse cx="190" cy="28" rx="18" ry="24" />
        <ellipse cx="187" cy="28" rx="14" ry="20" />
      </g>
    </svg>
  );
}

const FLOWER =
  'M-3-3C-10-6-8-13-2-11C1-15 7-12 5-7C11-7 12 0 6 2C8 8 2 11-2 7C-7 10-12 5-8 1C-12-1-9-5-3-3ZM-2 0A2 2 0 1 0 2 0A2 2 0 1 0-2 0';

/** Badan pengantin tanpa kepala; foto wajah ditempel di atasnya oleh <Hero>. */
export function CoupleBody({ className = '' }) {
  return (
    <svg viewBox="80 285 420 500" {...line(3)} {...base(className)}>
      {/* Pria */}
      <path d="M204 431L213 426L230 427L240 431M206 430L212 441M238 430L232 440" />
      <path d="M221 442C214 436 208 434 208 438L209 452C214 453 218 449 221 446C225 450 230 454 235 452L235 436C230 434 225 437 221 442Z" fill="currentColor" />
      <path d="M221 453L220 526" strokeWidth="2.2" />
      <path d="M204 432C186 437 172 446 166 462C160 482 158 500 159 516C162 532 169 546 179 556" />
      <path d="M183 474C176 486 172 502 173 516C176 520 181 524 187 526" />
      <path d="M241 432C257 436 268 444 272 458C278 482 283 512 283 540C282 549 281 557 279 564" />
      <path d="M252 478C257 502 264 532 270 566" />
      <path d="M194 436C191 464 189 498 188 526M246 435C248 466 248 498 247 526" strokeWidth="6" />
      <path d="M186 527C206 530 228 529 249 527" strokeWidth="5" />
      <g transform="translate(233 466) scale(0.78)">
        <path d={FLOWER} />
        <path d="M2 8L6 17M-1 8L-3 16" />
      </g>
      <path d="M187 530C174 558 170 612 171 660C172 686 174 708 177 727C186 731 197 730 205 727C207 690 212 640 217 549" />
      <path d="M217 549C221 566 220 620 222 660C223 690 225 712 228 729C237 731 247 730 253 727C260 690 263 650 262 610C262 578 258 550 249 530" />
      <path d="M181 731C176 744 176 758 188 774C200 768 206 752 203 731M231 731C226 746 227 760 238 774C251 768 256 750 251 731" />
      {/* Tangan bergandengan */}
      <path d="M270 566C267 572 268 578 274 580C281 582 288 579 290 573C291 567 286 563 279 564M274 573L275 579M281 572L282 580" />
      {/* Wanita */}
      <path d="M340 470C352 477 372 477 386 470" />
      <path d="M337 474C332 496 330 516 329 535M333 476C314 500 298 532 285 564M331 508C318 530 302 554 290 572" />
      <path d="M388 473C393 492 397 512 398 532M329 535C348 542 380 542 398 533" />
      <path d="M388 474C398 486 406 500 412 514M404 470C410 478 414 488 417 498" />
      <path d="M329 536C304 582 288 642 274 700C268 722 260 736 259 748C270 762 288 768 308 764M313 763C336 760 352 772 376 770C398 768 412 762 420 766C432 762 440 754 446 748C430 728 420 700 419 668C420 620 418 574 398 534" />
      {/* Buket dan bunga di lengan */}
      {[[340, 540, 1], [356, 530, 1.1], [374, 531, 1.1], [386, 543, 0.9], [349, 555, 1], [367, 550, 1.2], [360, 562, 0.8]].map(
        ([x, y, scale]) => (
          <path key={x} d={FLOWER} transform={`translate(${x} ${y}) scale(${scale})`} fill="#e7dfcc" strokeWidth={2.4 / scale} />
        )
      )}
      {[[392, 494, 0.9], [410, 496, 0.9], [402, 508, 0.8]].map(([x, y, scale]) => (
        <path key={x} d={FLOWER} transform={`translate(${x} ${y}) scale(${scale})`} fill="#e7dfcc" strokeWidth={2.4 / scale} />
      ))}
      <path d="M400 516C398 522 400 529 406 530C413 530 417 524 415 516" />
    </svg>
  );
}

export function Bunting({ className = '' }) {
  return (
    <svg viewBox="0 0 150 76" {...line(2.6)} {...base(className)}>
      <path d="M3 4C46 28 104 30 147 9" />
      <path d="M17 12L18 64C30 54 42 38 51 24M57 26L70 74C80 60 90 42 95 26M101 25L127 71C134 54 137 34 138 14" />
      {['translate(23 23) rotate(10 9 9)', 'translate(67 33)', 'translate(113 26) rotate(-10 9 9)'].map((transform) => (
        <g key={transform} transform={transform}>
          <path d={HEART} transform="scale(0.45)" strokeWidth="5" />
        </g>
      ))}
    </svg>
  );
}

export function Rings({ className = '' }) {
  return (
    <svg viewBox="0 0 90 74" {...line(1.8)} {...base(className)}>
      <circle cx="30" cy="46" r="24" />
      <circle cx="30" cy="46" r="19.5" />
      <circle cx="62" cy="46" r="24" />
      <circle cx="62" cy="46" r="19.5" />
      <path d="M16 24L3 12L10 3L24 1L32 8L25 22ZM3 12L32 8M10 3L14 11L16 24M24 1L21 10L25 22" />
    </svg>
  );
}

export function Sparkles({ className = '' }) {
  return (
    <svg viewBox="0 0 34 42" {...line(1.4)} {...base(className)}>
      <path d="M17 11Q18 20 25 22Q18 24 17 33Q16 24 9 22Q16 20 17 11Z" />
      <path d="M27 1Q27.5 5 31 6Q27.5 7 27 11Q26.5 7 23 6Q26.5 5 27 1ZM28 30Q28.5 34 32 35Q28.5 36 28 40Q27.5 36 24 35Q27.5 34 28 30ZM5 25Q5.5 29 9 30Q5.5 31 5 35Q4.5 31 1 30Q4.5 29 5 25Z" />
    </svg>
  );
}

/** Ulir di atas bingkai kalender. */
export function FrameCrest({ className = '' }) {
  return (
    <svg viewBox="0 0 190 56" {...line(8)} {...base(className)}>
      <path d="M30 32C22 36 14 28 19 20C26 9 42 18 37 34C33 46 18 52 6 51H42C68 46 68 6 95 6C122 6 122 46 148 51H184C172 52 157 46 153 34C148 18 164 9 171 20C176 28 168 36 160 32" />
      <circle cx="95" cy="30" r="5" fill="currentColor" />
    </svg>
  );
}

/** Hiasan di dalam bingkai kalender, sisi atas. */
export function FrameTop({ className = '' }) {
  return (
    <svg viewBox="0 0 360 44" {...line(7)} {...base(className)}>
      <path d="M22 18C16 22 9 16 13 10C20 2 34 12 28 24C22 34 12 32 9 28M26 28C58 32 82 6 122 12" />
      <path d="M338 18C344 22 351 16 347 10C340 2 326 12 332 24C338 34 348 32 351 28M334 28C302 32 278 6 238 12" />
      <path d="M180 16C164 6 144 14 146 22C150 30 170 24 180 16C166 22 162 36 170 38C178 38 180 26 180 16C180 26 182 38 190 38C198 36 194 22 180 16C190 24 210 30 214 22C216 14 196 6 180 16Z" strokeWidth="6" />
    </svg>
  );
}

/** Hiasan di dalam bingkai kalender, sisi bawah. */
export function FrameBottom({ className = '' }) {
  return (
    <svg viewBox="0 0 360 44" {...line(7)} {...base(className)}>
      <path d="M13 6C6 6 4 16 10 22C36 44 92 22 136 14C166 8 190 8 190 22C190 38 164 40 166 26C168 12 200 14 226 20C268 30 320 44 348 24C358 16 356 4 346 6" />
    </svg>
  );
}

// Garis bingkai bergelombang: elips yang radiusnya melekuk ke dalam di delapan titik.
const scallop = (rx, ry, depth) => {
  const points = Array.from({ length: 145 }, (_, index) => {
    const angle = (index / 144) * Math.PI * 2;
    const wave = 1 - depth * (1 - Math.pow(Math.abs(Math.sin(angle * 4 + Math.PI / 2)), 0.6));
    return `${(80 + rx * wave * Math.cos(angle)).toFixed(1)} ${(112 + ry * wave * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join('L')}Z`;
};
const RINGS = [scallop(78, 110, 0.12), scallop(74, 105, 0.12), scallop(68, 98, 0.08)];

/** Bingkai oval berenda; foto berada di belakangnya, di lubang tengah. */
export function OvalFrame({ className = '' }) {
  return (
    <svg viewBox="0 0 160 224" {...line(1.5)} {...base(className)}>
      <path d={RINGS[0]} />
      <path d={RINGS[1]} fill="#efe9da" strokeWidth="1" />
      <path d={RINGS[2]} strokeWidth="2" />
    </svg>
  );
}

/** Benang merah dari mempelai pria ke mempelai wanita, dengan simpul hati. */
export function Thread({ className = '' }) {
  return (
    <svg viewBox="0 0 300 360" {...line(3)} {...base(className)}>
      <path
        pathLength="1"
        className="kc-draw"
        d="M4 4C40 10 62 60 74 106C78 124 66 100 58 92C48 86 48 108 56 126C62 144 74 158 82 170C84 150 98 118 96 98C92 84 80 104 82 118C88 138 112 134 114 160C118 196 112 236 152 254C196 262 236 262 256 306C264 330 276 372 292 346"
      />
    </svg>
  );
}

function Glass({ transform }) {
  return (
    <path transform={transform} d="M0 0C-1 10 2 18 10 19C18 18 21 10 20 0ZM1 6H19M10 19V38M3 40C6 37 14 37 17 40Z" />
  );
}

function TableCandle({ transform }) {
  return (
    <path transform={transform} d="M0 0V24H6V0ZM3 0C0-4 1-8 3-12C6-8 6-4 3 0ZM-2 24H8L6 29H0ZM3 29V40M-3 42C0 39 6 39 9 42Z" />
  );
}

/** Meja makan berhias bunga. */
export function DiningTable({ className = '' }) {
  return (
    <svg viewBox="0 0 340 320" {...line(2.4)} {...base(className)}>
      {/* Kursi */}
      <path d="M16 208C8 160 8 98 36 90C54 88 58 106 58 120M26 206C20 164 22 108 38 101C48 99 49 112 49 126M16 208C14 236 8 256 2 270C2 276 8 276 11 272C20 252 25 232 26 210" />
      <path d="M326 208C334 150 336 70 312 62C296 60 290 84 290 108M318 190C324 146 324 80 311 74C301 74 300 92 300 112M326 208C328 246 332 274 336 300M318 212C322 246 325 270 329 296" />
      {/* Meja dan taplak */}
      <ellipse cx="180" cy="170" rx="146" ry="58" fill="#e7dfcc" strokeWidth="3" />
      <path d="M44 194C46 222 44 262 36 302M58 206C58 238 56 272 48 304M114 254C110 280 112 298 118 314M128 254C126 276 130 292 138 306M206 262C208 276 206 288 202 298M220 262C221 274 221 284 219 292M280 240C278 256 278 268 282 280M292 236C291 254 293 268 298 282M322 190C324 228 328 264 336 298" />
      {/* Vas dan bunga */}
      <path d="M162 82C158 104 158 124 164 140C174 144 188 144 194 140C200 122 200 104 196 82C186 78 172 78 162 82ZM170 81C168 102 169 124 173 142M179 80V143M188 81C190 102 189 124 185 142" fill="#e7dfcc" />
      <path d="M176 80C174 56 178 30 182 4M172 80C162 58 146 42 126 30M168 80C152 68 132 62 108 60M182 80C188 58 200 36 216 20M186 80C198 64 214 54 236 48M174 80C168 54 158 36 150 14M184 80C190 66 196 48 194 22" strokeWidth="1.8" />
      <path d="M182 4L177 12M182 4L188 13M181 14L175 22M181 14L188 23M180 24L174 32M180 24L187 32M126 30L125 40M126 30L136 32M136 38L133 48M136 38L146 40M108 60L114 68M108 60L118 56M122 62L128 72M122 62L132 58M216 20L206 22M216 20L215 31M208 32L198 34M208 32L208 44M236 48L226 46M236 48L230 58M224 54L214 52M224 54L217 64M150 14L146 24M150 14L157 22M155 28L150 36M155 28L163 36M150 72L140 80M158 76L150 88M202 70L214 78M196 76L206 88" strokeWidth="1.8" />
      <path d="M194 22L182 14M194 22L189 10M194 22L197 9M194 22L205 12M194 22L208 20M182 14H180M189 10V7M197 9V6M205 12L207 10M208 20H211" strokeWidth="1.8" />
      {/* Piring */}
      <g fill="#e7dfcc">
        <ellipse cx="92" cy="180" rx="37" ry="16" />
        <ellipse cx="92" cy="179" rx="26" ry="10" />
        <ellipse cx="180" cy="194" rx="29" ry="20" />
        <ellipse cx="180" cy="193" rx="20" ry="13" />
        <ellipse cx="264" cy="176" rx="37" ry="16" />
        <ellipse cx="264" cy="175" rx="26" ry="10" />
        <ellipse cx="88" cy="136" rx="23" ry="11" />
        <ellipse cx="88" cy="135" rx="15" ry="6" />
        <ellipse cx="284" cy="136" rx="25" ry="11" />
        <ellipse cx="284" cy="135" rx="17" ry="6" />
      </g>
      <path d="M134 182L124 206M140 184L131 208M135 182L131 178M135 182V176M224 176L240 202M216 178L230 206M224 176L219 173M224 176V170" />
      {/* Kue, gelas, lilin */}
      <path d="M116 134L142 124L156 132V146L118 148ZM116 134L156 132M118 141L156 139M110 150C124 156 148 156 162 149" fill="#e7dfcc" />
      <circle cx="136" cy="123" r="4" />
      <Glass transform="translate(106 78)" />
      <Glass transform="translate(254 78)" />
      <path d="M200 108C202 122 224 122 226 108ZM213 118V136M205 138C209 135 217 135 221 138ZM222 116C226 128 244 126 246 114ZM235 124V142M227 144C231 141 239 141 243 144Z" />
      <TableCandle transform="translate(98 110)" />
      <TableCandle transform="translate(138 134)" />
      <TableCandle transform="translate(246 108)" />
      <path d="M164 164C166 156 176 150 184 154C186 162 176 170 168 168ZM170 164L179 157" strokeWidth="1.5" />
    </svg>
  );
}

function Flame({ x, y }) {
  return <path d={`M${x} ${y}C${x - 5} ${y - 6} ${x - 3} ${y - 11} ${x} ${y - 17}C${x + 4} ${y - 11} ${x + 5} ${y - 6} ${x} ${y}Z`} />;
}

/** Tempat lilin lima cabang. */
export function Candelabra({ className = '' }) {
  return (
    <svg viewBox="0 0 96 176" {...line(1.5)} {...base(className)}>
      <Flame x={48} y={20} />
      {[7, 21, 75, 89].map((x) => (
        <g key={x}>
          <Flame x={x} y={48} />
          <path d={`M${x - 3} 50V88H${x + 3}V50ZM${x - 1} 56V74M${x - 6} 88H${x + 6}L${x + 4} 95H${x - 4}Z`} />
        </g>
      ))}
      <path d="M44 22V66H52V22ZM47 30V54M39 66H57L54 73H42ZM44 73C40 78 42 84 45 87H51C54 84 56 78 52 73" />
      <path d="M7 95C7 112 26 116 34 108C38 103 42 104 46 108M21 95C22 104 30 104 34 100C39 96 43 98 46 101M89 95C89 112 70 116 62 108C58 103 54 104 50 108M75 95C74 104 66 104 62 100C57 96 53 98 50 101" />
      <path d="M45 87L44 112C38 118 40 124 45 127L44 150C42 156 36 160 33 164H63C60 160 54 156 52 150L51 127C56 124 58 118 52 112L51 87M33 164C30 172 38 174 48 174C58 174 66 172 63 164M44 112H52M45 127H51M38 169H58" />
    </svg>
  );
}

/** Tiga lilin berpita di sudut perangko. */
export function RibbonCandles({ className = '' }) {
  return (
    <svg viewBox="0 0 72 122" {...line(1.3)} {...base(className)}>
      {[[12, 24], [36, 4], [60, 16]].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x - 3} ${y + 14}V88H${x + 3}V${y + 14}ZM${x} ${y + 24}V70`} />
          <Flame x={x} y={y + 13} />
          <path d={`M${x} 88C${x - 9} 80 ${x - 11} 92 ${x} 89C${x + 11} 92 ${x + 9} 80 ${x} 88M${x} 89L${x - 6} 106M${x} 89L${x + 5} 108M${x - 5} 88V96H${x + 5}V88M${x} 96V112`} />
          <ellipse cx={x} cy="115" rx="10" ry="4" />
        </g>
      ))}
    </svg>
  );
}

export function BankIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 60 60" fill="currentColor" {...base(className)}>
      <path d="M30 2L57 17V22H3V17ZM30 8A5 5 0 1 0 30 18A5 5 0 1 0 30 8Z" fillRule="evenodd" />
      <path d="M8 25H18V28H16V44H18V47H8V44H10V28H8ZM25 25H35V28H33V44H35V47H25V44H27V28H25ZM42 25H52V28H50V44H52V47H42V44H44V28H42ZM6 49H54V53H6ZM2 54H58V59H2Z" />
    </svg>
  );
}

/** Dua kelingking yang terhubung benang merah. */
export function PinkyThread({ className = '' }) {
  return (
    <svg viewBox="0 0 384 190" {...line(2.6)} {...base(className)}>
      {/* Tangan kiri */}
      <path d="M58 34L66 14C68 10 73 12 72 17L66 38C64 46 60 52 56 58C52 66 46 70 42 74M58 34C54 26 48 24 46 30M46 30C42 20 35 20 35 28M35 28C31 22 25 26 28 34L36 44M46 30L50 42M35 28L42 42M28 34C26 48 30 58 28 66C24 74 18 80 14 88" />
      <path d="M10 52C16 60 22 64 28 68M42 82C62 104 66 134 52 166C46 176 40 184 34 184C22 180 12 168 4 154M50 100C54 124 52 142 42 160M12 88C10 94 10 100 10 106M30 84C28 90 28 94 30 98" />
      {/* Benang */}
      <path pathLength="1" className="kc-draw" d="M66 34C96 52 126 74 160 84C186 90 206 72 198 62C194 56 188 60 187 66C186 58 178 56 175 62C172 72 188 86 206 82C240 74 276 46 306 34" />
      {/* Tangan kanan */}
      <path d="M306 34L302 12C302 7 307 6 309 11L314 34M306 34C300 40 302 50 310 56C316 62 318 68 318 74M314 34C312 24 320 20 324 28M324 28C324 18 333 18 335 28M335 28C338 22 345 26 343 34L338 48M324 28L322 44M335 28L330 46M343 34C346 46 344 54 338 62" />
      <path d="M312 84C304 110 304 138 308 164M318 80C312 100 310 118 312 132" />
      <path d="M380 26C362 38 344 58 330 78C322 100 318 124 312 142C308 158 308 176 316 184C336 188 360 187 382 188C380 134 380 80 380 26Z" fill="currentColor" />
    </svg>
  );
}

/** Sepasang gelas berpita. */
export function Toast({ className = '' }) {
  return (
    <svg viewBox="0 0 92 116" {...line(1.8)} {...base(className)}>
      {['rotate(7 28 60) translate(14 2)', 'rotate(-9 64 60) translate(50 2)'].map((transform) => (
        <g key={transform} transform={transform}>
          <path d="M2 2C0 22 2 44 13 54C24 44 26 22 24 2ZM1 16H25M13 54V104M2 108C6 102 20 102 24 108ZM6 22C6 32 8 40 11 45" />
          <path d="M13 60C2 48-6 62 2 66C8 68 11 64 13 60C24 48 32 62 24 66C18 68 15 64 13 60M13 60C10 70 4 78-1 84M13 60C16 72 21 78 27 82" />
        </g>
      ))}
    </svg>
  );
}
