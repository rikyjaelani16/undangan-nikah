import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Hearts } from '../art';
import { Banner, CouplePhoto } from './art-a';

// "2025-04-20" -> "20.04.2025"
const dotDate = (iso = '') => String(iso).split('-').reverse().join('.');

export default function Hero() {
  const data = useContent();
  const { mempelai, pembuka, sambutan, tampilkan, tanggal } = data;
  const { wanita, pria } = mempelai;
  const paragraphs = tampilkan.sambutan ? sambutan.filter(Boolean) : [];

  return (
    <section id="beranda" className="px-6 pt-8 text-center">
      <Reveal>
        <p className="pl-[0.45em] text-base font-bold uppercase tracking-[0.45em] text-marun">
          The Wedding Of
        </p>
        <h2 className="mt-5 break-words text-[2rem] font-bold leading-tight tracking-[0.01em] text-zaitun">
          {wanita.panggilan} &amp; {pria.panggilan}
        </h2>

        <div className="relative mt-8">
          <CouplePhoto src={data.foto_doodle_utama || data.foto_sampul} alt={`Foto ${wanita.panggilan} dan ${pria.panggilan}`} />
          <Hearts className="absolute left-0 top-[40%] w-[14%]" />
          <Hearts className="absolute right-0 top-[32%] w-[14%] -scale-x-100" />
        </div>
        <Banner className="relative mx-1 -mt-1">
          <time dateTime={tanggal} className="pl-[0.1em] text-[1.25rem] tracking-[0.1em]">
            {dotDate(tanggal)}
          </time>
        </Banner>
      </Reveal>

      <Reveal className="mt-10">
        <div className="mx-auto max-w-[20rem] space-y-4 text-[0.95rem] leading-[1.5] tracking-[0.03em] text-zaitun">
          {pembuka.salam && <p>{pembuka.salam.replace(/’/g, "'")}</p>}
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </Reveal>

      <svg aria-hidden="true" viewBox="0 0 24 24" className="mx-auto mt-4 h-6 w-6 text-[#9b978a] motion-safe:animate-bounce" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </section>
  );
}
