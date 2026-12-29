import { BrushStroke, Daisy, DriedSprig, Heart, Sunflower } from './art';

/** Judul bagian dengan huruf kuas. */
export function Title({ as: Tag = 'h2', className = '', children }) {
  return (
    <Tag className={`sb-brush break-words text-[2.6rem] leading-[1.05] text-[#2B2522] ${className}`}>
      {children}
    </Tag>
  );
}

/** Keterangan tulisan tangan berwarna cokelat. */
export function Script({ as: Tag = 'p', className = '', children }) {
  return <Tag className={`sb-hand text-[1.35rem] leading-snug text-[#8A5F42] ${className}`}>{children}</Tag>;
}

/** Label pil cokelat (nama lengkap, dsb.). */
export function Pill({ className = '', children }) {
  return (
    <span className={`inline-block max-w-full break-words rounded-xl bg-[#946A4B] px-5 py-1.5 text-[1.05rem] font-medium leading-snug tracking-wide text-white shadow-[0_6px_14px_-8px_rgba(90,74,66,0.7)] ${className}`}>
      {children}
    </span>
  );
}

/** Label tanggal di atas coretan kuas cokelat. */
export function DateBanner({ className = '', children }) {
  return (
    <div className={`relative inline-flex max-w-full items-center justify-center px-7 py-2.5 ${className}`}>
      <BrushStroke className="absolute inset-0 h-full w-full text-[#6E5444]" />
      <span className="sb-hand relative text-[1.35rem] font-bold leading-tight tracking-wide text-[#FBF6EF]">
        {children}
      </span>
    </div>
  );
}

/** Garis titik-titik dengan hati di tengah. */
export function DottedHeart({ className = '' }) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center gap-3 ${className}`}>
      <span className="h-0 w-24 border-t-[3px] border-dotted border-white/90" />
      <Heart className="h-4 w-4 text-white drop-shadow-[0_1px_1px_rgba(90,74,66,0.35)]" />
      <span className="h-0 w-24 border-t-[3px] border-dotted border-white/90" />
    </div>
  );
}

/** Selotip washi; posisi dan rotasi lewat className. */
export function Tape({ className = '', tone = 'kraft' }) {
  return <span aria-hidden="true" className={`sb-tape sb-tape-${tone} ${className}`} />;
}

const initialOf = (text) => text?.trim().charAt(0).toUpperCase() || '♡';

/** Isi bingkai saat foto belum ada: inisial dengan huruf kuas. */
export function PhotoPlaceholder({ label, className = '' }) {
  return (
    <div className={`flex h-full w-full flex-col items-center justify-center bg-[linear-gradient(150deg,#D9C4AE,#BFA084)] ${className}`}>
      <span aria-hidden="true" className="sb-brush text-[4.5rem] leading-none text-white/95">
        {initialOf(label)}
      </span>
      <Heart className="mt-2 h-4 w-4 text-white/80" />
    </div>
  );
}

/**
 * Bingkai foto scrapbook: sudut membulat, garis putih tipis di dalam,
 * selotip di dua sudut dan bunga kering yang menyembul.
 */
export function PhotoFrame({ src, alt, label, flip = false, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <div className="sb-frame relative aspect-[4/5] overflow-hidden rounded-[1.4rem] bg-[#E8DED2]">
        {src ? (
          <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <PhotoPlaceholder label={label} />
        )}
        <span aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[1rem] border border-white/80" />
      </div>
      {/* Selotip di satu diagonal, bunga kering di diagonal lainnya. */}
      <Tape className={`-top-1.5 ${flip ? '-right-4 rotate-[38deg]' : '-left-4 rotate-[-38deg]'}`} />
      <Tape tone="stripe" className={`-bottom-1.5 ${flip ? '-left-4 rotate-[38deg]' : '-right-4 rotate-[-38deg]'}`} />
      <DriedSprig className={`sb-sway absolute -top-12 w-16 ${flip ? '-left-8 -scale-x-100' : '-right-8'}`} />
      <Sunflower stem={false} className={`sb-float absolute -bottom-7 w-[4.5rem] ${flip ? '-right-7' : '-left-7'}`} />
      <Daisy stem={false} className={`absolute -bottom-3 w-8 ${flip ? 'right-8' : 'left-8'}`} />
    </div>
  );
}

/** Polaroid kecil (foto atau inisial). */
export function Polaroid({ src, alt, label, caption, className = '' }) {
  return (
    <figure className={`bg-[#FFFDF9] p-[6%] pb-[18%] shadow-[0_10px_18px_-8px_rgba(60,45,35,0.45)] ${className}`}>
      <div className="aspect-square w-full overflow-hidden bg-[#E8DED2]">
        {src ? (
          <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <PhotoPlaceholder label={label} className="[&>span]:text-[2.6rem]" />
        )}
      </div>
      {caption && (
        <figcaption className="sb-hand mt-1 truncate text-center text-base leading-none text-[#6B5E57]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/** Tombol / tautan pil cokelat. */
export const BUTTON =
  'sb-btn inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-2xl bg-[#946A4B] px-6 text-[1.05rem] font-medium tracking-wide text-white';
export const BUTTON_OUTLINE =
  'sb-btn inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border-[1.5px] border-[#946A4B] bg-[#FFFDF9]/70 px-5 text-[0.95rem] font-medium tracking-wide text-[#7A5539]';
