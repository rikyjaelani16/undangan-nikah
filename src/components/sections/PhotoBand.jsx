import { useContent } from '../../context/content';
import { Divider } from '../ui/Ornaments';
import Reveal from '../ui/Reveal';

/** Jeda foto selebar kolom. `position` menentukan bagian foto yang ditonjolkan. */
export default function PhotoBand({ quote, position = '50% 50%' }) {
  const data = useContent();
  return (
    <section
      aria-label={quote ? 'Kutipan' : undefined}
      aria-hidden={quote ? undefined : true}
      className={`relative flex items-center justify-center overflow-clip bg-moss text-paper ${
        quote ? 'min-h-[32rem]' : 'h-[26rem]'
      }`}
    >
      <img
        src={data.foto_sampul}
        alt=""
        loading="lazy"
        className={`absolute inset-0 h-full w-full object-cover ${quote ? 'parallax-slow scale-110' : 'scale-[1.35]'}`}
        // Kutipan diperbesar dari tengah agar geseran parallax tidak menyisakan celah.
        style={{ objectPosition: position, transformOrigin: quote ? 'center' : position }}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${
          quote ? 'bg-ink/60' : 'bg-gradient-to-b from-moss/30 via-transparent to-moss/40'
        }`}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-4 border border-paper/35" />

      {quote && (
        <Reveal className="relative px-10 py-16 text-center">
          <figure>
            <blockquote className="mx-auto max-w-xs font-display text-[1.7rem] italic leading-relaxed drop-shadow-[0_1px_10px_rgba(43,42,37,0.9)]">
              “{quote.teks}”
            </blockquote>
            <Divider className="mx-auto mt-8 w-36 text-paper" />
            <figcaption className="mt-5 text-[11px] uppercase tracking-[0.3em] drop-shadow-[0_1px_6px_rgba(43,42,37,0.9)]">
              {quote.sumber}
            </figcaption>
          </figure>
        </Reveal>
      )}
    </section>
  );
}
