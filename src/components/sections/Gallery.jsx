import { useState } from 'react';
import { useContent } from '../../context/content';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import Lightbox from '../ui/Lightbox';
import { Bloom } from '../ui/Ornaments';

// Setelah foto utama, pola berulang tiap 5 ubin: dua pasang lengkung yang
// saling bercermin, lalu satu ubin lebar.
const PATTERN = [
  'aspect-[3/4] rounded-t-full',
  'aspect-[3/4] rounded-b-full',
  'aspect-[3/4] rounded-b-full',
  'aspect-[3/4] rounded-t-full',
  'col-span-2 aspect-[3/2] rounded-sm',
];

const tileShape = (index, total) => {
  if (index === 0) return 'col-span-2 aspect-[4/5] rounded-t-full';
  const step = (index - 1) % PATTERN.length;
  // Ubin kiri tanpa pasangan di akhir dilebarkan agar grid tidak bolong.
  if (index === total - 1 && (step === 0 || step === 2)) {
    return 'col-span-2 aspect-[3/2] rounded-sm';
  }
  return PATTERN[step];
};

function Placeholder() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-[inherit] border border-line bg-sand text-olive">
      <Bloom variant="peony" className="w-24" />
      <span className="font-display text-lg italic text-muted">Foto menyusul</span>
          </div>
  );
}

export default function Gallery() {
  const { galeri: items, mempelai } = useContent();
  const [activeIndex, setActiveIndex] = useState(null);

  if (items.length === 0) return null;

  // Hanya entri yang berisi path yang bisa dibuka; "" adalah bingkai kosong.
  const photos = items.filter(Boolean);
  const altText = (index) =>
    `Foto ${index + 1} ${mempelai.wanita.panggilan} dan ${mempelai.pria.panggilan}`;

  let photoCount = 0;

  return (
    <section className="section relative overflow-clip">

      <Reveal>
        <SectionHeading eyebrow="Galeri" title="Momen Kami" />
      </Reveal>

      <Reveal>
        <ul className="relative grid grid-cols-2 gap-3">
          {items.map((src, index) => {
            const photoIndex = src ? photoCount++ : null;

            return (
              <li key={`${index}-${src}`} className={`depth overflow-hidden ${tileShape(index, items.length)}`}>
                {src ? (
                  <button
                    type="button"
                    onClick={() => setActiveIndex(photoIndex)}
                    className="block h-full w-full overflow-hidden rounded-[inherit] bg-sand focus-visible:-outline-offset-4"
                    aria-label={`Perbesar ${altText(photoIndex)}`}
                  >
                    <img
                      src={src}
                      alt={altText(photoIndex)}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ) : (
                  <Placeholder />
                )}
              </li>
            );
          })}
        </ul>
      </Reveal>

      <Lightbox
        photos={photos}
        altText={altText}
        index={activeIndex}
        onChange={setActiveIndex}
        onClose={() => setActiveIndex(null)}
      />
    </section>
  );
}
