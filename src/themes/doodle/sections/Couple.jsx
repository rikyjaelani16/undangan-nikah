import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Squiggle, Title } from '../art';
import { InstagramIcon, LaceFrame } from './art-b';

// Menerima "nama", "@nama", atau URL profil lengkap.
const instagramHandle = (value = '') =>
  value
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .split(/[/?#]/)[0];

function Portrait({ person }) {
  return (
    <div className="relative aspect-[200/264] w-full">
      <div className="absolute inset-x-[8%] inset-y-[6.06%] flex items-center justify-center overflow-hidden rounded-[50%] bg-marun shadow-[0_12px_20px_-12px_rgba(43,42,37,0.55)]">
        {person.foto ? (
          <img
            src={person.foto}
            alt={`Foto ${person.nama}`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <span aria-hidden="true" className="text-6xl font-bold text-krem">
            {person.panggilan?.charAt(0)}
          </span>
        )}
      </div>
      <LaceFrame className="absolute inset-0 h-full w-full overflow-visible text-marun" />
    </div>
  );
}

export default function Couple() {
  const { mempelai } = useContent();
  const people = [
    { ...mempelai.wanita, sebutan: 'Putri' },
    { ...mempelai.pria, sebutan: 'Putra' },
  ];

  return (
    <section id="mempelai" className="px-5 py-12">
      <Reveal className="text-center">
        <Squiggle className="mx-auto w-[88%]" />
        <Title className="mt-12 uppercase !tracking-[0.12em]">Bride &amp; Groom</Title>
      </Reveal>

      <div className="mt-10">
        {people.map((person, index) => {
          const handle = instagramHandle(person.instagram);
          const flipped = index % 2 === 1;

          return (
            <Reveal key={person.sebutan}>
              {index > 0 && (
                <p aria-hidden="true" className="my-9 text-center text-[2.2rem] leading-none text-marun">
                  &amp;
                </p>
              )}

              <div className={`flex items-center gap-3 ${flipped ? 'flex-row-reverse' : ''}`}>
                <div className="w-[47%] shrink-0">
                  <Portrait person={person} />
                </div>

                <div className="min-w-0 flex-1 break-words pl-1">
                  <h3 className="text-[min(7vw,1.75rem)] font-bold leading-[1.3] tracking-[0.05em] text-marun">
                    {person.nama}
                  </h3>
                  <p className="mt-3 text-base leading-[1.6] tracking-wide">
                    {person.anak_ke || person.sebutan} dari
                    <span className="block">
                      Bapak {person.bapak} &amp; Ibu {person.ibu}
                    </span>
                  </p>
                  {handle && (
                    <a
                      href={`https://www.instagram.com/${encodeURIComponent(handle)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex min-h-[44px] max-w-full items-center gap-2 text-base tracking-wide text-zaitun"
                    >
                      <InstagramIcon className="h-5 w-5 shrink-0" />
                      <span className="sr-only">Instagram </span>
                      <span className="min-w-0 break-all">@{handle}</span>
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
