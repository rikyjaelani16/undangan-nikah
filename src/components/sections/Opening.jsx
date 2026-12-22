import { useContent } from '../../context/content';
import { formatLongDate } from '../../lib/date';
import { Divider, FloralCorner } from '../ui/Ornaments';
import Reveal from '../ui/Reveal';

const part = (date, options) => new Intl.DateTimeFormat('id-ID', options).format(date);

/** Tanggal bergaya cetakan: hari | angka besar | bulan dan tahun. */
function EditorialDate({ iso }) {
  const date = new Date(`${iso}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return <p className="mt-8 text-sm tracking-wide">{formatLongDate(iso)}</p>;
  }

  return (
    <time dateTime={iso} className="mt-8 flex items-center justify-center">
      <span className="sr-only">{formatLongDate(iso)}</span>
      <span aria-hidden="true" className="flex items-center">
        <span className="w-24 border-y border-line py-2 text-xs uppercase tracking-[0.25em]">
          {part(date, { weekday: 'long' })}
        </span>
        <span className="px-5 font-display text-6xl leading-none text-clay">
          {part(date, { day: '2-digit' })}
        </span>
        <span className="w-24 border-y border-line py-2 text-xs uppercase tracking-[0.25em]">
          {part(date, { month: 'short', year: 'numeric' })}
        </span>
      </span>
    </time>
  );
}

export default function Opening() {
  const data = useContent();
  const { mempelai, pembuka, sambutan, tanggal, tampilkan, foto_sampul: foto } = data;

  return (
    <section className="relative overflow-clip px-8 py-20 text-center">

      <Reveal>
        <p className="eyebrow">Undangan Pernikahan</p>

        <div className="relative mx-auto mt-10 max-w-[18rem]">
          <div
            aria-hidden="true"
            className="absolute -inset-3 rounded-t-full border border-bronze/50"
          />
          <div className="relative aspect-[3/4] overflow-hidden rounded-t-full bg-sand depth">
            <img src={foto} alt="Foto kedua mempelai" className="h-full w-full object-cover object-[50%_70%]" />
          </div>
          <FloralCorner className="parallax absolute -left-10 -top-8 w-48" />
          <FloralCorner bottom className="parallax-slow absolute -bottom-10 -right-10 w-48" />
        </div>

        <h1 className="mt-14 break-words text-6xl font-medium leading-none">
          <span className="block">{mempelai.wanita.panggilan}</span>
          <span className="my-2 block text-4xl font-normal italic text-clay">&amp;</span>
          <span className="block">{mempelai.pria.panggilan}</span>
        </h1>
        <EditorialDate iso={tanggal} />
      </Reveal>

      <Reveal className="mt-20">
        <Divider className="mx-auto w-44 text-bronze" />
        <p className="mt-8 font-display text-2xl italic leading-snug text-olive">
          {pembuka.salam}
        </p>
        {tampilkan.sambutan && (
          <div className="mx-auto mt-10 max-w-xs space-y-4 text-sm leading-relaxed text-muted">
            {sambutan.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        )}
      </Reveal>
    </section>
  );
}
