import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Heading, TumpalBand } from '../art/Motifs';

export default function Story() {
  const { cerita } = useContent();
  const chapters = (cerita ?? []).filter((chapter) => chapter?.judul || chapter?.isi);
  if (chapters.length === 0) return null;

  return (
    <section id="cerita" className="relative bg-[#EDE5D3] px-6 pb-16 pt-20">
      <TumpalBand className="absolute inset-x-0 top-0" />
      <Reveal>
        <Heading eyebrow="Perjalanan Kami">Kisah Kasih</Heading>
      </Reveal>

      <ol className="ps-timeline relative mt-10 space-y-9 pl-11">
        {chapters.map((chapter, index) => (
          <li key={index} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[2.13rem] top-3 h-3.5 w-3.5 rotate-45 border border-[#C9A86A] bg-[#7A2E3A] shadow-[0_0_0_3px_#EDE5D3]"
            />
            <Reveal>
              <div className="border border-[#7A2E3A]/20 bg-[#FBF7EE] px-5 py-5 shadow-[0_16px_30px_-26px_rgba(74,58,51,0.9)]">
                {chapter.waktu && <p className="ps-eyebrow !pl-0 !tracking-[0.22em]">{chapter.waktu}</p>}
                <h3 className="ps-script mt-1 break-words text-[2.1rem] leading-tight text-[#7A2E3A]">{chapter.judul}</h3>
                {chapter.isi && <p className="mt-2 break-words text-[1.05rem] leading-relaxed">{chapter.isi}</p>}
                {chapter.foto && (
                  <img
                    src={chapter.foto}
                    alt={chapter.judul || `Cerita ${index + 1}`}
                    loading="lazy"
                    className="mt-4 aspect-[4/3] w-full rounded-t-[999px] object-cover"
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
