import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { OvalFrame, Thread } from '../art';
import { Face, Words } from '../ui';

function Portrait({ person, girl }) {
  return (
    <div className="relative mx-auto aspect-[160/224] w-full">
      <OvalFrame className="absolute inset-0 h-full w-full text-[var(--kc-green)]" />
      <div className="absolute inset-x-[13%] inset-y-[10%] overflow-hidden rounded-[50%] bg-[#5b6b34]">
        {person.foto ? (
          <img src={person.foto} alt={`Foto ${person.nama}`} loading="lazy" className="h-full w-full object-cover object-bottom" />
        ) : (
          <div className="absolute inset-x-[16%] bottom-[14%] top-[22%]">
            <Face girl={girl} />
          </div>
        )}
      </div>
    </div>
  );
}

function Person({ person, role, child, girl, className }) {
  const parents = [person.bapak && `Bapak ${person.bapak}`, person.ibu && `Ibu ${person.ibu}`].filter(Boolean);
  const handle = person.instagram?.replace(/^@/, '').trim();

  return (
    <article className={`relative w-[47%] text-center ${className}`}>
      <div className="px-[4%]">
        <Portrait person={person} girl={girl} />
      </div>
      <p className="mt-3 text-[1.15rem] leading-tight text-[var(--kc-red)]">{role}</p>
      <h3 className="kc-pen mt-1 break-words text-[1.4rem] leading-tight text-[var(--kc-red)]">{person.nama}</h3>
      {parents.length > 0 && (
        <p className="mt-2 break-words text-[1rem] leading-normal">
          {person.anak_ke || child} dari {parents.join(' & ')}
        </p>
      )}
      {handle && (
        <a
          href={`https://instagram.com/${encodeURIComponent(handle)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] max-w-full items-center break-all text-[var(--kc-red)] underline underline-offset-4"
        >
          @{handle}
        </a>
      )}
    </article>
  );
}

export default function Couple() {
  const { wanita, pria } = useContent().mempelai;

  return (
    <section className="kc-page !px-5">
      <Words className="mx-auto max-w-[23rem] text-center text-[1.2rem] leading-[1.7]">
        Dengan penuh sukacita, kami mengundang Anda untuk menjadi bagian dari momen istimewa saat kami merayakan ikatan suci pernikahan
      </Words>
      <Reveal>
        {/* Kolom wanita dimulai lebih rendah; benangnya menghubungkan kedua bingkai. */}
        <div className="relative mx-auto mt-8 max-w-[25rem]">
          <Thread className="absolute left-[42%] top-[4.5rem] w-[56%] text-[var(--kc-wine)]" />
          <div className="flex items-start justify-between">
            <Person person={pria} role="The Groom" child="Putra tercinta" />
            <Person person={wanita} role="The Bride" child="Putri tercinta" girl className="mt-[62%]" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
