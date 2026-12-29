import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Heart, InstagramIcon } from '../art';
import { PhotoFrame, Pill, Script, Title } from '../ui';
import { instagramHandle } from '../util';

function Person({ person, flip }) {
  const handle = instagramHandle(person.instagram);
  const parents = [person.bapak && `Bapak ${person.bapak}`, person.ibu && `Ibu ${person.ibu}`].filter(Boolean);

  return (
    <div className="text-center">
      <Reveal>
        <PhotoFrame
          src={person.foto}
          alt={`Foto ${person.nama || person.panggilan}`}
          label={person.panggilan}
          flip={flip}
          className={`mx-auto w-[72%] ${flip ? 'rotate-[1.5deg]' : '-rotate-[1.5deg]'}`}
        />
      </Reveal>

      <Reveal className="mt-10">
        <h3 className="sb-brush break-words text-[clamp(3.2rem,15vw,4rem)] leading-none text-[#2B2522]">
          {person.panggilan}
        </h3>
        {person.nama && <Pill className="mt-4">{person.nama}</Pill>}

        {(person.anak_ke || parents.length > 0) && (
          <p className="mx-auto mt-4 max-w-[20rem] text-[0.95rem] leading-relaxed">
            {person.anak_ke || (flip ? 'Putra' : 'Putri')}
            {parents.length > 0 && (
              <>
                {' '}dari
                <span className="block font-medium text-[#5A4A42]">{parents.join(' & ')}</span>
              </>
            )}
          </p>
        )}

        {handle && (
          <a
            href={`https://www.instagram.com/${encodeURIComponent(handle)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-full px-3 text-[0.95rem] text-[#7A5539] underline-offset-4 hover:underline"
          >
            <InstagramIcon className="h-5 w-5 shrink-0" />
            <span className="sr-only">Instagram </span>
            <span className="min-w-0 break-all">@{handle}</span>
          </a>
        )}
      </Reveal>
    </div>
  );
}

export default function Couple() {
  const { mempelai } = useContent();

  return (
    <section id="mempelai" className="px-6 py-14">
      <Reveal className="text-center">
        <Script>Dengan memohon rahmat Allah SWT</Script>
        <Title className="mt-1">Mempelai</Title>
        <p className="mx-auto mt-3 max-w-[20rem] text-[0.95rem] leading-relaxed">
          Kami bermaksud menyelenggarakan pernikahan putra-putri kami:
        </p>
      </Reveal>

      <div className="mt-14">
        <Person person={mempelai.wanita} />

        <div aria-hidden="true" className="my-14 flex items-center justify-center gap-4">
          <span className="h-px w-16 bg-[#B98B6A]/60" />
          <span className="sb-brush text-[3.5rem] leading-none text-[#B98B6A]">&amp;</span>
          <Heart className="-ml-3 -mt-6 h-4 w-4 text-[#C0605A]" />
          <span className="h-px w-16 bg-[#B98B6A]/60" />
        </div>

        <Person person={mempelai.pria} flip />
      </div>
    </section>
  );
}
