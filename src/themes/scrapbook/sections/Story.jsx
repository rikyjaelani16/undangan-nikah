import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Heart } from '../art';
import { Script, Tape, Title } from '../ui';

export default function Story() {
  const { cerita = [] } = useContent();
  const chapters = cerita.filter((chapter) => chapter?.judul || chapter?.isi);
  if (chapters.length === 0) return null;

  return (
    <section id="cerita" className="px-6 py-12">
      <Reveal className="text-center">
        <Script>Perjalanan kami</Script>
        <Title className="mt-1">Kisah Cinta</Title>
      </Reveal>

      <div className="relative mt-10">
        {/* Garis waktu cokelat tipis dengan hati di ujungnya. */}
        <span aria-hidden="true" className="absolute bottom-3 left-[1.1rem] top-3 w-px bg-[#B98B6A]" />
        <Heart className="absolute -bottom-1 left-[0.8rem] h-3 w-[0.65rem] text-[#B98B6A]" />

        <ol className="space-y-8">
          {chapters.map((chapter, index) => (
            <li key={index} className="relative pl-12">
              <span
                aria-hidden="true"
                className="absolute left-0 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#B98B6A] bg-[#F7F1EA] shadow-sm"
              >
                <Heart className="h-3.5 w-3.5 text-[#B98B6A]" />
              </span>

              <Reveal>
                <article className="relative rounded-[1.4rem] bg-[#FFFDF9]/90 px-5 pb-6 pt-5 shadow-[0_14px_26px_-18px_rgba(60,45,35,0.6)]">
                  {chapter.foto && (
                    <div className="relative mb-4 -rotate-1">
                      <img
                        src={chapter.foto}
                        alt={chapter.judul || `Kisah ${index + 1}`}
                        loading="lazy"
                        className="aspect-[4/3] w-full rounded-xl object-cover"
                      />
                      <Tape className="-top-2.5 left-1/2 -translate-x-1/2 -rotate-3" />
                    </div>
                  )}
                  {chapter.judul && (
                    <h3 className="sb-brush break-words text-[1.75rem] leading-tight text-[#8A5F42]">
                      {chapter.judul}
                    </h3>
                  )}
                  {chapter.waktu && <p className="mt-0.5 text-[0.85rem] text-[#6B5E57]/90">{chapter.waktu}</p>}
                  {chapter.isi && (
                    <p className="mt-3 whitespace-pre-line break-words text-[0.95rem] leading-relaxed">{chapter.isi}</p>
                  )}
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
