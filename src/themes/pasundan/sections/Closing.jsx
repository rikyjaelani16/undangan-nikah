import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { formatDotDate } from '../../../lib/date';
import { Heading, TumpalBand } from '../art/Motifs';
import ToileScene from '../art/Scene';
import { useInView } from '../motion';

export default function Closing() {
  const data = useContent();
  const [sceneRef, seen] = useInView();
  const families = data.tampilkan?.turut_mengundang ? (data.turut_mengundang ?? []).filter(Boolean) : [];
  const couple = [data.mempelai?.wanita?.panggilan, data.mempelai?.pria?.panggilan].filter(Boolean);

  // Margin negatif menutup ruang bawah <main>, sehingga warna marun sampai ke tepi di balik menu.
  return (
    <footer className="-mb-24">
      {families.length > 0 && (
        <section className="ps-paper px-8 py-16 text-center">
          <Reveal>
            <Heading eyebrow="Turut Mengundang">Keluarga Besar</Heading>
            <ul className="mt-6 space-y-2 break-words text-[1.15rem] leading-snug">
              {families.map((family, index) => (
                <li key={`${family}-${index}`}>{family}</li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      <section className="ps-paper px-8 pb-10 pt-4 text-center">
        <Reveal>
          <p className="mx-auto max-w-[21rem] text-[1.12rem] leading-relaxed">
            Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan
            memberikan doa restu.
          </p>
          <p className="mt-5 text-[1.15rem] italic text-[#7A2E3A]">Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
        </Reveal>
      </section>

      <div ref={sceneRef} className="relative aspect-[400/880] w-full">
        <ToileScene play={seen}>
          <div className="relative z-10 flex flex-col items-center px-6 pt-[36%] text-center">
            <p className="ps-in ps-names ps-script text-[clamp(3rem,15vw,4.2rem)] leading-none text-[#7A2E3A]" style={{ '--delay': '0.8s' }}>
              Hatur Nuhun
            </p>
            {couple.length > 0 && (
              <p className="ps-in ps-names ps-script mt-3 break-words text-[clamp(1.8rem,8vw,2.4rem)] leading-tight text-[#A85567]" style={{ '--delay': '1.2s' }}>
                {couple.join(' & ')}
              </p>
            )}
            {data.tanggal && (
              <p className="ps-in mt-2 font-sans text-[0.72rem] tracking-[0.32em] text-[#4A3A33]" style={{ '--delay': '1.5s' }}>
                {formatDotDate(data.tanggal)}
              </p>
            )}
          </div>
        </ToileScene>
      </div>

      <section className="relative bg-[#7A2E3A] px-8 pb-28 pt-10 text-center text-[#F8F1E4]">
        <TumpalBand className="absolute inset-x-0 top-0" />
        <p className="mt-3 font-sans text-[0.72rem] uppercase tracking-[0.3em] text-[#F3E6D0]">Kami yang berbahagia</p>
        {couple.length > 0 && <p className="ps-script mt-2 text-[2.2rem] leading-tight">{couple.join(' & ')}</p>}
        <p className="mt-8 font-sans text-xs tracking-wide text-[#F8F1E4]/75">Dibuat oleh Riky Dev</p>
      </section>
    </footer>
  );
}
