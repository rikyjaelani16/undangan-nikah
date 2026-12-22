import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Hearts, Squiggle, Title } from '../art';

export default function Closing() {
  const data = useContent();
  const families = data.tampilkan?.turut_mengundang
    ? (data.turut_mengundang ?? []).filter(Boolean)
    : [];
  const couple = [data.mempelai?.wanita?.panggilan, data.mempelai?.pria?.panggilan].filter(Boolean);

  // Margin negatif menutup ruang bawah <main>, sehingga warna marun sampai ke tepi di balik menu.
  return (
    <footer className="-mb-24">
      {families.length > 0 && (
        <section className="px-8 py-14 text-center">
          <Reveal>
            <Squiggle className="mx-auto mb-10 h-9 w-full max-w-[18rem]" />
            <Title>Turut Mengundang</Title>
            <ul className="mt-6 space-y-2 break-words text-lg leading-snug tracking-wide">
              {families.map((family, index) => (
                <li key={`${family}-${index}`}>{family}</li>
              ))}
            </ul>
            <Hearts className="mx-auto mt-7 h-12 w-14" />
          </Reveal>
        </section>
      )}

      <section className="bg-marun px-8 pb-28 pt-20 text-center text-krem">
        <Reveal>
          <p className="text-xl tracking-[0.06em]">Thank you for your blessings</p>
          {couple.length > 0 && (
            <p className="mt-6 break-words text-[clamp(2rem,10vw,2.5rem)] font-bold leading-tight tracking-[0.06em]">
              {couple.join(' & ')}
            </p>
          )}
          <span aria-hidden="true" className="mt-9 block h-px bg-krem/30" />
          <p className="mx-auto mt-8 max-w-[19rem] text-base leading-7 tracking-wide text-krem/90">
            Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
            berkenan hadir dan memberikan doa restu.
          </p>
          <p className="mt-6 text-lg leading-snug tracking-wide">
            Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
          </p>
        </Reveal>
        <p className="mt-12 text-sm tracking-wide text-krem/70">Dibuat oleh Riky Dev</p>
      </section>
    </footer>
  );
}
