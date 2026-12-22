import { useContent } from '../../context/content';
import Reveal from '../ui/Reveal';
import SectionHeading from '../ui/SectionHeading';
import { Bloom } from '../ui/Ornaments';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

export default function Story() {
  const { cerita } = useContent();
  if (cerita.length === 0) return null;

  return (
    <section className="section !px-6">
      <Reveal>
        <SectionHeading eyebrow="Perjalanan" title="Cerita Kami" />
      </Reveal>

      <ol className="ml-3 text-left">
        {cerita.map((chapter, index) => (
          <li key={`${index}-${chapter.judul}`} className="relative pb-7 pl-7 last:pb-0">
            {/* Garis waktu per bab, berhenti di penanda bab terakhir. */}
            {index < cerita.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 top-7 w-0.5 -translate-x-1/2 bg-gradient-to-b from-bronze/50 to-bronze/20"
              />
            )}
            {index > 0 && (
              <span aria-hidden="true" className="absolute left-0 top-0 h-7 w-0.5 -translate-x-1/2 bg-bronze/20" />
            )}
            <Bloom className="absolute -left-6 top-1 z-10 w-12" />
            <Reveal>
              <div className="depth rounded-2xl rounded-tl-[2.5rem] border border-line/70 bg-paper px-5 pb-5 pt-6">
              <p className="eyebrow !tracking-[0.2em]">
                Bab {ROMAN[index] ?? index + 1}
                {chapter.waktu && ` · ${chapter.waktu}`}
              </p>
              <h3 className="mt-1 text-2xl font-medium leading-tight">{chapter.judul}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{chapter.isi}</p>
              {chapter.foto && (
                <img
                  src={chapter.foto}
                  alt={chapter.judul}
                  loading="lazy"
                  className="mt-4 aspect-[4/3] w-full rounded-lg object-cover"
                />
              )}
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
