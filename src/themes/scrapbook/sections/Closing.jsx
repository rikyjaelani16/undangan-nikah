import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Clothespin, Daisy, DriedSprig, Heart, Sunflower } from '../art';
import { DottedHeart, Polaroid, Script, Tape, Title } from '../ui';
import { coupleOf } from '../util';

const parentsOf = (person = {}) =>
  [person.bapak && `Bapak ${person.bapak}`, person.ibu && `Ibu ${person.ibu}`].filter(Boolean).join(' & ');

export default function Closing() {
  const data = useContent();
  const couple = coupleOf(data);
  const names = couple.join(' & ');
  const families = data.tampilkan?.turut_mengundang ? (data.turut_mengundang ?? []).filter(Boolean) : [];
  const { wanita = {}, pria = {} } = data.mempelai ?? {};
  const sides = [
    { title: 'Mempelai Wanita', parents: parentsOf(wanita) },
    { title: 'Mempelai Pria', parents: parentsOf(pria) },
  ].filter((side) => side.parents);

  return (
    <footer className="px-6 pt-12">
      {families.length > 0 && (
        <section aria-label="Turut mengundang" className="pb-12 text-center">
          <Reveal>
            <Script>Turut Mengundang</Script>
            <ul className="mt-3 space-y-1.5 break-words text-[0.95rem] leading-relaxed">
              {families.map((family, index) => (
                <li key={`${family}-${index}`}>{family}</li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      <section aria-label="Penutup" className="text-center">
        <Reveal>
          <div className="sb-crumpled relative rounded-[2rem] px-6 pb-10 pt-12">
            <Tape className="-top-2.5 left-10 -rotate-6" />
            <Tape tone="stripe" className="-top-2.5 right-10 rotate-6" />

            <div className="relative mx-auto w-[58%]">
              <div className="sb-swing" style={{ '--sb-rot': '-3deg', '--sb-dur': '4.2s' }}>
                <Polaroid src={data.foto_sampul} alt={`Foto ${names}`} label={names} caption={names} className="mt-3" />
                <Clothespin className="absolute left-1/2 top-0 w-[9%] -translate-x-1/2 -translate-y-[30%]" />
              </div>
              <Sunflower stem={false} className="sb-float absolute -bottom-5 -left-9 w-20" />
              <Daisy stem={false} className="absolute -left-2 bottom-8 w-9" />
              <DriedSprig className="sb-sway absolute -right-8 -top-6 w-14 rotate-12" />
            </div>

            <p className="mx-auto mt-10 max-w-[20rem] text-[0.95rem] leading-relaxed">
              Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir
              dan memberikan doa restu.
            </p>
            <p className="sb-hand mt-4 text-[1.35rem] leading-snug text-[#2B2522]">
              Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
            </p>

            <DottedHeart className="mt-7" />

            <Script className="mt-6">Kami yang berbahagia</Script>
            {names && (
              <Title as="p" className="mt-1 !text-[clamp(2.8rem,13vw,3.4rem)]">
                {names}
              </Title>
            )}

            {sides.length > 0 && (
              <div className="mt-6 space-y-4">
                {sides.map((side) => (
                  <div key={side.title}>
                    <p className="sb-hand text-[1.3rem] leading-none text-[#8A5F42]">Keluarga Besar {side.title}</p>
                    <p className="mt-1 text-[0.9rem]">{side.parents}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Reveal>

        <p className="mt-10 flex items-center justify-center gap-1.5 text-xs text-[#6B5E57]/90">
          Dibuat dengan <Heart className="h-3 w-3 text-[#B5524A]" />
          <span className="sr-only">cinta</span> oleh Riky Dev
        </p>
      </section>
    </footer>
  );
}
