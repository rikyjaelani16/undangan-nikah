import { useContent } from '../../context/content';
import Reveal from '../ui/Reveal';
import SectionHeading from '../ui/SectionHeading';
import { Divider, FloralCorner, Sprig } from '../ui/Ornaments';

// Menerima "nama", "@nama", atau URL profil lengkap.
const instagramHandle = (value = '') =>
  value
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .split(/[/?#]/)[0];

/** Pengganti foto: inisial di dalam lingkaran. */
function Monogram({ initial }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 266"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full bg-sand"
    >
      <circle cx="100" cy="100" r="58" className="fill-paper" />
      <circle cx="100" cy="100" r="66" fill="none" className="stroke-bronze/30" />
      <text
        x="100"
        y="124"
        textAnchor="middle"
        fontSize="80"
        className="fill-bronze font-display italic"
      >
        {initial}
      </text>
    </svg>
  );
}

function Portrait({ person, mirrored }) {
  return (
    <div className="relative mx-auto w-60">
      <Sprig
        className={`absolute -left-10 w-14 -rotate-[18deg] ${mirrored ? 'top-28' : 'top-16'}`}
      />
      <Sprig
        className={`absolute -right-10 w-14 -scale-x-100 rotate-[18deg] ${
          mirrored ? 'top-14' : 'top-32'
        }`}
      />

      <div className="depth relative rounded-t-full border border-bronze/50 bg-paper p-1.5">
        <div className="rounded-t-full border border-bronze/25 p-1.5">
          <div className="aspect-[3/4] overflow-hidden rounded-t-full">
            {person.foto ? (
              <img
                src={person.foto}
                alt={`Foto ${person.nama}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              <Monogram initial={person.panggilan.charAt(0)} />
            )}
          </div>
        </div>
      </div>

      {/* Rangkaian bunga menjorok keluar bingkai agar terasa berlapis. */}
      <img
        src="/images/flora/posy.webp"
        alt=""
        width={800}
        height={560}
        loading="lazy"
        aria-hidden="true"
        className={`parallax pointer-events-none absolute -bottom-12 -left-8 w-[19rem] max-w-none ${
          mirrored ? '-scale-x-100' : ''
        }`}
      />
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
    <section className="section relative overflow-clip bg-sand">
      <FloralCorner className="parallax-slow absolute -left-4 top-0 w-44" />
      <FloralCorner className="parallax-slow absolute -right-4 top-0 w-44 -scale-x-100" />

      <div className="relative">
        <Reveal>
          <SectionHeading eyebrow="Mempelai" title="Kedua Mempelai" />
        </Reveal>

        {people.map((person, index) => {
          const handle = instagramHandle(person.instagram);
          return (
            <Reveal key={person.sebutan}>
              {index > 0 && (
                <div aria-hidden="true" className="my-12">
                  <p className="font-display text-6xl italic leading-none text-clay">
                    &amp;
                  </p>
                  <Divider className="mx-auto mt-4 w-40 text-clay" />
                </div>
              )}

              <Portrait person={person} mirrored={index % 2 === 1} />

              <h3 className="mt-16 text-4xl font-medium italic leading-tight">
                {person.nama}
              </h3>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-muted">
                {person.anak_ke || person.sebutan} dari
                <span className="block text-ink">
                  Bapak {person.bapak} &amp; Ibu {person.ibu}
                </span>
              </p>
              {handle && (
                <a
                  href={`https://www.instagram.com/${encodeURIComponent(handle)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline mt-5"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-4 w-4"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
                  </svg>
                  <span className="sr-only">Instagram </span>@{handle}
                </a>
              )}
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
