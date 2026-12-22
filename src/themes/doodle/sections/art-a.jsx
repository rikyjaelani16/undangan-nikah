// Gambar coretan dan bingkai foto untuk sampul sampai ayat. Semuanya buatan sendiri.
import { useEffect, useId, useState } from 'react';
import './a.css';

const decorative = (className) => ({
  'aria-hidden': true,
  focusable: 'false',
  className: `pointer-events-none select-none ${className}`,
});

/** Pita bersimpul dengan dua ujung yang meliuk. */
export function Bow({ className = '' }) {
  return (
    <svg
      viewBox="0 0 260 66"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.900"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...decorative(`text-zaitun ${className}`)}
    >
      <path d="M128 18C116 6 94-1 80 5C70 10 74 20 88 22C102 24 118 21 128 20" />
      <path d="M121 16C108 8 93 6 83 10C90 15 108 17 121 16" />
      <path d="M140 18C152 5 176-1 189 5C200 11 194 22 179 23C165 24 150 21 140 20" />
      <path d="M147 16C159 8 175 6 185 10C177 15 160 17 147 16" />
      <path d="M128 15C133 11 140 13 141 18C142 23 137 27 132 26C127 25 125 19 128 15Z" />
      <path d="M128 23C112 34 96 22 80 29C62 37 58 54 42 46C31 40 20 42 5 55L15 56L13 63C24 52 33 49 42 54C60 63 67 45 83 37C99 30 114 42 132 26" />
      <path d="M140 23C156 36 170 24 187 29C206 35 205 50 221 46C236 42 236 27 256 27L249 33L256 38C240 37 240 50 224 54C203 59 203 42 186 37C171 33 156 44 136 26" />
    </svg>
  );
}

/** Spanduk marun; isinya diletakkan di tengah pita. */
export function Banner({ children, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 470 80" {...decorative('block h-auto w-full text-marun')}>
        <path d="M62 30L3 36L22 55L5 76L62 70Z" fill="currentColor" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
        <path d="M408 30L467 36L448 55L465 76L408 70Z" fill="currentColor" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
        <path d="M40 60L62 71L62 56Z" fill="#6E2C35" />
        <path d="M430 60L408 71L408 56Z" fill="#6E2C35" />
        <path d="M40 9Q235-3 430 9L432 61Q235 49 38 61Z" fill="currentColor" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" />
      </svg>
      <div className="absolute inset-x-0 top-[6%] flex h-[66%] items-center justify-center text-krem">
        {children}
      </div>
    </div>
  );
}

/** Dua cincin, satu bermata berlian. */
export function Rings({ className = '' }) {
  return (
    <svg
      viewBox="0 0 164 122"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...decorative(`text-marun ${className}`)}
    >
      <g transform="rotate(-24 38 62)">
        <ellipse cx="38" cy="62" rx="28" ry="36" />
        <ellipse cx="41" cy="62" rx="21" ry="30" />
      </g>
      <g transform="rotate(28 98 86)">
        <ellipse cx="98" cy="86" rx="28" ry="33" />
        <ellipse cx="100" cy="87" rx="20" ry="26" />
      </g>
      <path d="M104 41L113 28L133 30L140 43L121 60Z" />
      <path d="M104 41L140 43M113 28L116 42L121 60M133 30L129 42L121 60M116 42L123 29L129 42" />
      <path d="M104 18L99 10M120 15L120 4M137 19L144 10M148 32L159 28M149 48L158 53" />
    </svg>
  );
}

// Bentuk hati dalam satuan 0..1 agar mengikuti ukuran elemen yang dipotong.
const HEART_UNIT =
  'M0.5 1C0.24 0.83 0 0.62 0 0.33C0 0.13 0.13 0 0.27 0C0.38 0 0.46 0.07 0.5 0.18C0.54 0.07 0.62 0 0.73 0C0.87 0 1 0.13 1 0.33C1 0.62 0.76 0.83 0.5 1Z';

// Foto berlatar transparan tampil sebagai stiker; foto biasa masuk ke bingkai.
function useCutout(src) {
  const [cutout, setCutout] = useState(false);

  useEffect(() => {
    setCutout(false);
    if (!src) return undefined;
    let cancelled = false;
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0, 32, 32);
        const { data } = context.getImageData(0, 0, 32, 32);
        let clear = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] < 40) clear += 1;
        if (!cancelled) setCutout(clear > 60);
      } catch {
        // Gambar dari domain lain tanpa izin CORS: anggap foto biasa.
      }
    };
    image.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  return cutout;
}

/** Foto sampul: di depan hati marun (stiker) atau dipotong berbentuk hati. */
export function HeartPhoto({ src, alt }) {
  const cutout = useCutout(src);
  const clipId = `hati-${useId().replace(/:/g, '')}`;
  const clip = { clipPath: `url(#${clipId})` };

  return (
    <div className="relative aspect-[296/280] w-full">
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <clipPath id={clipId} clipPathUnits="objectBoundingBox">
          <path d={HEART_UNIT} />
        </clipPath>
      </svg>

      {cutout ? (
        <>
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[72%] bg-marun" style={clip} />
          <img src={src} alt={alt} className="dd-sticker absolute bottom-0 left-[3%] h-[76%] w-[94%] object-contain object-bottom" />
        </>
      ) : (
        <div className="absolute inset-0 bg-marun" style={clip}>
          <div className="absolute inset-[2.5%] bg-krem" style={clip}>
            <div className="absolute inset-[1.5%] bg-marun" style={clip}>
              <img src={src} alt={alt} className="h-full w-full object-cover object-[50%_72%]" style={clip} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Foto berdua di atas spanduk: stiker bergaris marun atau bingkai lengkung. */
export function CouplePhoto({ src, alt }) {
  const cutout = useCutout(src);

  if (cutout) {
    return <img src={src} alt={alt} className="dd-sticker mx-auto block h-52 w-[70%] object-contain object-bottom" />;
  }

  return (
    <div className="mx-auto w-[58%] rounded-t-[999px] border-[3px] border-marun bg-krem p-1.5 pb-0">
      <div className="aspect-[4/5] overflow-hidden rounded-t-[999px] border-2 border-b-0 border-marun">
        <img src={src} alt={alt} className="h-full w-full object-cover object-[50%_75%]" />
      </div>
    </div>
  );
}
