import { useState } from 'react';
import Lightbox from '../../../components/ui/Lightbox';
import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Heading, MegaMendung } from '../art/Motifs';
import { faintCloudTile } from '../art/patterns';

const EMPTY_TILE = faintCloudTile('#7A2E3A', 0.1);

function Placeholder() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#EDE5D3] text-center" style={{ backgroundImage: EMPTY_TILE }}>
      <MegaMendung className="w-14" fg="#A85567" bg="#EDE5D3" />
      <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#7A2E3A]">Foto menyusul</span>
    </div>
  );
}

export default function Gallery() {
  const { galeri: items = [], mempelai } = useContent();
  const [activeIndex, setActiveIndex] = useState(null);

  if (items.length === 0) return null;

  // Hanya entri yang berisi path yang bisa dibuka; "" adalah bingkai kosong.
  const photos = items.filter(Boolean);
  const altText = (index) => `Foto ${index + 1} ${mempelai.wanita.panggilan} dan ${mempelai.pria.panggilan}`;
  let photoCount = 0;

  return (
    <section id="galeri" className="ps-paper px-6 py-16">
      <Reveal>
        <Heading eyebrow="Galeri">Potret Bahagia</Heading>
      </Reveal>

      <ul className="mt-10 grid grid-cols-2 gap-3">
        {items.map((src, index) => {
          const photoIndex = src ? photoCount++ : null;
          // Foto pertama selebar halaman berbentuk gapura; sisa satu ubin di akhir juga dilebarkan.
          const first = index === 0;
          const wide = first || (index === items.length - 1 && items.length % 2 === 0);

          return (
            <li key={`${index}-${src}`} className={wide ? 'col-span-2' : ''}>
              <Reveal className="h-full">
                <div
                  className={`overflow-hidden border-[3px] border-[#FBF7EE] shadow-[0_0_0_1px_rgba(201,168,106,0.9),0_16px_28px_-20px_rgba(74,58,51,0.9)] ${
                    first ? 'aspect-[4/5] rounded-t-[999px]' : wide ? 'aspect-[4/3] rounded-[12px]' : 'aspect-[3/4] rounded-[12px]'
                  }`}
                >
                  {src ? (
                    <button
                      type="button"
                      onClick={() => setActiveIndex(photoIndex)}
                      className="block h-full w-full focus-visible:-outline-offset-4"
                      aria-label={`Perbesar ${altText(photoIndex)}`}
                    >
                      <img
                        src={src}
                        alt={altText(photoIndex)}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.04]"
                      />
                    </button>
                  ) : (
                    <Placeholder />
                  )}
                </div>
              </Reveal>
            </li>
          );
        })}
      </ul>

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
