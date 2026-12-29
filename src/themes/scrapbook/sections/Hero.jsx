import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { ChevronIcon, DriedFlower } from '../art';
import { DateBanner, DottedHeart, PhotoFrame, Script } from '../ui';
import { coupleOf, headlineDate } from '../util';

export default function Hero() {
  const data = useContent();
  const { pembuka, sambutan = [], tampilkan } = data;
  const names = coupleOf(data).join(' & ');
  const paragraphs = tampilkan.sambutan ? sambutan.filter(Boolean) : [];
  const date = headlineDate(data);

  return (
    <section id="beranda" className="px-7 pb-8 pt-12 text-center">
      <Reveal>
        <DriedFlower className="sb-sway mx-auto w-9" />
        <Script className="mt-1 !text-[1.5rem]">The Wedding of</Script>
        <h2 className="sb-brush mt-2 break-words text-[clamp(2.8rem,13vw,3.5rem)] leading-[1.05] text-[#2B2522]">
          {names}
        </h2>
      </Reveal>

      <Reveal className="mt-10">
        <div className="relative mx-auto w-[78%]">
          <PhotoFrame src={data.foto_sampul} alt={`Foto ${names}`} label={names} />
        </div>
      </Reveal>

      {date && (
        <Reveal className="mt-12">
          <DateBanner>{date}</DateBanner>
        </Reveal>
      )}

      <Reveal className="mt-6">
        <DottedHeart />
        <div className="mx-auto mt-7 max-w-[21rem] space-y-4 text-[0.95rem] leading-relaxed">
          {pembuka?.salam && <p className="sb-hand text-[1.4rem] leading-snug text-[#2B2522]">{pembuka.salam}</p>}
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </Reveal>

      <div aria-hidden="true" className="mt-8 flex flex-col items-center text-[#8A5F42]">
        <span className="rounded-full border border-[#B98B6A]/60 bg-white/50 px-4 py-0.5 text-xs tracking-wide">
          Gulir ke bawah
        </span>
        <ChevronIcon className="mt-1 h-5 w-5 motion-safe:animate-bounce" />
      </div>
    </section>
  );
}
