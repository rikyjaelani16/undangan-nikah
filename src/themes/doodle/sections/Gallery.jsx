import { useState } from 'react';
import Lightbox from '../../../components/ui/Lightbox';
import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Title } from '../art';
import { Camera } from './art-c';

function Placeholder() {
  return (
    <div className="h-full w-full bg-[#E9E1C8] p-2.5">
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-[255px_14px_225px_14px/14px_225px_14px_255px] border-2 border-dashed border-marun/60 text-center text-marun">
        <Camera className="w-12" />
        <span className="text-base tracking-[0.06em]">Foto menyusul</span>
      </div>
    </div>
  );
}

export default function Gallery() {
  const { galeri: items = [], mempelai } = useContent();
  const [activeIndex, setActiveIndex] = useState(null);

  if (items.length === 0) return null;

  // Hanya entri yang berisi path yang bisa dibuka; "" adalah bingkai kosong.
  const photos = items.filter(Boolean);
  const altText = (index) =>
    `Foto ${index + 1} ${mempelai.wanita.panggilan} dan ${mempelai.pria.panggilan}`;
  let photoCount = 0;

  return (
    <section id="galeri" className="px-[6%] py-12">
      <Reveal className="text-center">
        <Title className="!text-[1.75rem]">Our Memories</Title>
      </Reveal>

      <ul className="mt-8 grid grid-cols-2 gap-3.5">
        {items.map((src, index) => {
          const photoIndex = src ? photoCount++ : null;
          // Foto pertama selebar halaman; sisa satu ubin di akhir juga dilebarkan.
          const wide = index === 0 || (index === items.length - 1 && items.length % 2 === 0);

          return (
            <li key={`${index}-${src}`} className={wide ? 'col-span-2' : ''}>
              <Reveal className="h-full">
                <div
                  className={`overflow-hidden rounded-[14px] shadow-[0_8px_18px_-8px_rgba(43,42,37,0.45)] ${
                    wide ? 'aspect-[4/3]' : 'aspect-[3/4]'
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
                        className="h-full w-full object-cover"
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
