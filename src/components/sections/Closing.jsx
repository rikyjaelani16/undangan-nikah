import { useContent } from '../../context/content';
import Reveal from '../ui/Reveal';
import { Bloom, Divider, FloralCorner } from '../ui/Ornaments';

export default function Closing() {
  const data = useContent();
  const families = data.tampilkan?.turut_mengundang
    ? (data.turut_mengundang ?? []).filter(Boolean)
    : [];
  const couple = [data.mempelai?.wanita?.panggilan, data.mempelai?.pria?.panggilan].filter(
    Boolean
  );

  return (
    <footer>
      {families.length > 0 && (
        <section className="section relative overflow-clip">
          <Reveal>
            <p className="eyebrow">Keluarga</p>
            <h2 className="mt-3 text-4xl font-medium leading-tight">Turut Mengundang</h2>
            <Divider className="mx-auto mt-5 w-32 text-clay" />
            <ul className="mt-8 space-y-3 font-display text-xl leading-snug text-olive">
              {families.map((family, index) => (
                <li key={`${family}-${index}`}>{family}</li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      <section className="relative isolate overflow-clip bg-moss px-8 pb-28 pt-44 text-center text-paper">
        {data.foto_sampul && (
          <img
            src={data.foto_sampul}
            alt=""
            loading="lazy"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_80%]"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-moss via-moss/85 to-moss"
        />
        <FloralCorner className="parallax absolute -left-2 top-2 w-48 [--shift:14px]" />
        <FloralCorner className="parallax absolute -right-2 top-2 w-48 -scale-x-100 [--shift:14px]" />

        <Reveal className="relative">
          <h2 className="text-5xl font-medium leading-tight">Terima Kasih</h2>
          <Divider className="mx-auto mt-5 w-32 text-clay" />
          <p className="mx-auto mt-8 max-w-xs text-sm leading-relaxed text-paper/90">
            Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila
            Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.
          </p>
          <p className="mt-8 font-display text-2xl italic leading-snug">
            Wassalamu’alaikum Warahmatullahi Wabarakatuh
          </p>
          {couple.length > 0 && (
            <>
              <p className="mt-14 text-[11px] uppercase tracking-[0.3em] text-paper/80">
                Kami yang berbahagia
              </p>
              <Bloom className="mx-auto mt-2 w-28" />
              <p className="mt-4 font-display text-5xl font-medium leading-tight">
                {couple.join(' & ')}
              </p>
            </>
          )}
        </Reveal>
        <p className="mt-20 text-xs text-paper/70">Dibuat oleh Riky Dev</p>
      </section>
    </footer>
  );
}
