import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Heart, PinkyThread } from '../art';
import { Words } from '../ui';

export default function Story() {
  const { cerita } = useContent();
  if (!cerita?.length) return null;

  return (
    <section className="kc-page">
      <Words as="h2" className="kc-pen text-center text-[2.3rem] leading-tight text-[var(--kc-red)]">Our Story</Words>
      <ol className="mx-auto mt-7 w-full max-w-[21rem]">
        {cerita.map((chapter, index) => (
          <li key={index} className="relative pb-9 pl-9 last:pb-0">
            {/* Garis putus-putus berhenti di hati terakhir. */}
            {index < cerita.length - 1 && (
              <span aria-hidden="true" className="absolute -bottom-1 left-[0.56rem] top-3 border-l-[3px] border-dashed border-[var(--kc-green)]" />
            )}
            <Heart className="absolute left-0 top-1 h-5 w-[1.3rem] text-[var(--kc-red)]" />
            <Words as="h3" className="text-[1.3rem] leading-tight">{chapter.judul}</Words>
            {chapter.waktu && <p className="mt-0.5 text-[0.95rem] text-[var(--kc-red)]">{chapter.waktu}</p>}
            <Words className="mt-1.5 text-[1.05rem] leading-relaxed tracking-[0.03em]">{chapter.isi}</Words>
            {chapter.foto && (
              <img src={chapter.foto} alt={chapter.judul} loading="lazy" className="mt-3 aspect-[4/3] w-full -rotate-1 border-[6px] border-white object-cover" />
            )}
          </li>
        ))}
      </ol>
      <Reveal>
        <PinkyThread className="mx-auto mt-10 w-full max-w-[22rem] text-[#962a2b]" />
      </Reveal>
    </section>
  );
}
