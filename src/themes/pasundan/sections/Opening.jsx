import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { formatLongDate } from '../../../lib/date';
import ArchPhoto from '../art/ArchPhoto';
import { LilyCorner, Ornament, TumpalBand } from '../art/Motifs';
import { faintCloudTile } from '../art/patterns';

const WATERMARK = faintCloudTile('#7A2E3A', 0.06);

export default function Opening() {
  const data = useContent();
  const { mempelai, pembuka, sambutan = [], tampilkan, tanggal } = data;
  const { wanita, pria } = mempelai;
  const paragraphs = tampilkan.sambutan ? sambutan.filter(Boolean) : [];
  const initials = `${wanita.panggilan?.charAt(0) || ''}${pria.panggilan?.charAt(0) || ''}`;

  return (
    <section id="beranda" className="ps-paper relative px-7 pb-16 pt-16 text-center">
      <TumpalBand className="absolute inset-x-0 top-0" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: WATERMARK }} />

      <Reveal className="relative">
        <p className="ps-eyebrow">Sampurasun</p>
        {pembuka.salam && (
          <p className="mx-auto mt-4 max-w-[20rem] text-[1.3rem] italic leading-snug text-[#7A2E3A]">
            {pembuka.salam.replace(/’/g, "'")}
          </p>
        )}
      </Reveal>

      <Reveal className="relative mt-10">
        <div className="relative mx-auto w-[72%] max-w-[300px]">
          <ArchPhoto
            src={data.foto_sampul}
            alt={`Foto ${wanita.panggilan} dan ${pria.panggilan}`}
            initials={initials}
            aspect="aspect-[3/4]"
          />
          <LilyCorner className="-bottom-8 -left-12 w-32 -rotate-90" />
          <LilyCorner className="-right-12 -top-6 w-28 rotate-90" />
        </div>
      </Reveal>

      <Reveal className="relative mt-10">
        <p className="ps-eyebrow">Pernikahan</p>
        <h2 className="ps-script mt-2 break-words text-[clamp(2.8rem,13vw,3.6rem)] leading-[1.1] text-[#7A2E3A]">
          {wanita.panggilan} <span className="text-[0.7em] text-[#A85567]">&amp;</span> {pria.panggilan}
        </h2>
        {tanggal && (
          <time dateTime={tanggal} className="mt-3 block font-sans text-[0.8rem] uppercase tracking-[0.24em] text-[#4A3A33]">
            {formatLongDate(tanggal)}
          </time>
        )}
        <Ornament className="mx-auto mt-5 w-48" />
      </Reveal>

      {paragraphs.length > 0 && (
        <Reveal className="relative mt-6">
          <div className="mx-auto max-w-[22rem] space-y-4 text-[1.12rem] leading-relaxed">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </Reveal>
      )}
    </section>
  );
}
