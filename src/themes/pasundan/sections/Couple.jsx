import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import ArchPhoto from '../art/ArchPhoto';
import { Heading, Icon, Ornament } from '../art/Motifs';

// Menerima "nama", "@nama", atau URL profil lengkap.
const instagramHandle = (value = '') =>
  value
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .split(/[/?#]/)[0];

function Person({ person }) {
  const handle = instagramHandle(person.instagram);

  return (
    <div className="flex flex-col items-center text-center">
      <ArchPhoto
        src={person.foto}
        alt={`Foto ${person.nama || person.panggilan}`}
        initials={person.panggilan?.charAt(0)}
        className="w-[62%] max-w-[250px]"
      />
      <p className="ps-eyebrow mt-7">{person.peran}</p>
      <h3 className="ps-script mt-1 max-w-full break-words text-[clamp(2.6rem,12vw,3.2rem)] leading-[1.15] text-[#7A2E3A]">
        {person.panggilan}
      </h3>
      {person.nama && (
        <p className="max-w-full break-words text-[1.35rem] font-semibold leading-snug text-[#4A3A33]">{person.nama}</p>
      )}
      <p className="mt-3 max-w-[19rem] text-[1.05rem] leading-relaxed">
        {person.anak_ke || person.sebutan} dari
        <span className="block font-semibold">
          Bapak {person.bapak} &amp; Ibu {person.ibu}
        </span>
      </p>
      {handle && (
        <a
          href={`https://www.instagram.com/${encodeURIComponent(handle)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex min-h-[44px] max-w-full items-center gap-2 font-sans text-[0.85rem] tracking-wide text-[#4F6B4C] underline-offset-4 hover:underline"
        >
          <Icon name="instagram" className="h-4 w-4 shrink-0" />
          <span className="sr-only">Instagram </span>
          <span className="min-w-0 break-all">@{handle}</span>
        </a>
      )}
    </div>
  );
}

export default function Couple() {
  const { mempelai } = useContent();
  const people = [
    { ...mempelai.wanita, sebutan: 'Putri', peran: 'Mempelai Wanita' },
    { ...mempelai.pria, sebutan: 'Putra', peran: 'Mempelai Pria' },
  ];

  return (
    <section id="mempelai" className="ps-paper px-6 py-16">
      <Reveal>
        <Heading eyebrow="Dengan Ridho Allah">Sang Mempelai</Heading>
        <p className="mx-auto mt-4 max-w-[21rem] text-center text-[1.05rem] italic leading-relaxed">
          Dua hati yang dipertemukan, dipersatukan dalam ikatan suci pernikahan.
        </p>
      </Reveal>

      <div className="mt-12">
        {people.map((person, index) => (
          <Reveal key={person.peran}>
            {index > 0 && (
              <div aria-hidden="true" className="my-10 flex flex-col items-center">
                <Ornament className="w-40" />
                <span className="ps-script -mt-1 text-[3.6rem] leading-none text-[#A85567]">&amp;</span>
              </div>
            )}
            <Person person={person} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
