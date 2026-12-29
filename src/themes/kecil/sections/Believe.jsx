import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Bunting } from '../art';
import { Words } from '../ui';

export default function Believe() {
  const { sambutan = [], pembuka = {}, tampilkan } = useContent();
  const paragraphs = tampilkan.sambutan ? sambutan.filter(Boolean) : [];

  return (
    <section className="kc-page text-center">
      <Reveal>
        <Bunting className="mx-auto w-36 text-[var(--kc-red)]" />
      </Reveal>
      <Words as="h2" className="kc-script mt-7 text-[2.6rem] leading-tight text-[var(--kc-red)]">
        Can You Believe it?
      </Words>
      <div className="mx-auto mt-5 max-w-[23rem] space-y-1 text-[1.2rem] leading-[1.75]">
        <Words>Rasanya baru kemarin kita masih anak-anak, dan kini kita akan menikah.</Words>
        {paragraphs.map((paragraph, index) => (
          <Words key={index}>{paragraph}</Words>
        ))}
      </div>

      {tampilkan.kutipan && pembuka.ayat && (
        <figure className="mx-auto mt-14 max-w-[21rem] text-[var(--kc-red)]">
          {pembuka.salam && <Words className="mb-4 text-[var(--kc-green)]">{pembuka.salam.replace(/’/g, "'")}</Words>}
          <blockquote>
            <Words className="text-[1.1rem] leading-relaxed">{pembuka.ayat}</Words>
          </blockquote>
          {pembuka.sumber && <figcaption className="mt-2 text-[var(--kc-green)]">{pembuka.sumber}</figcaption>}
        </figure>
      )}
    </section>
  );
}
