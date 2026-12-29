import { useState } from 'react';
import Lightbox from '../../../components/ui/Lightbox';
import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { CameraIcon } from '../art';
import { Script, Tape, Title } from '../ui';

// Kemiringan berselang-seling agar terasa ditempel tangan.
const TILTS = ['-rotate-2', 'rotate-[2.5deg]', 'rotate-1', '-rotate-[1.5deg]'];
const TAPES = ['kraft', 'stripe', 'dot'];

function Placeholder() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#EAE0D3] text-[#8A5F42]">
      <CameraIcon className="w-10" />
      <span className="sb-hand text-[1.15rem]">Foto menyusul</span>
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
    <section id="galeri" className="px-5 py-12">
      <Reveal className="text-center">
        <Title>Galeri Kami</Title>
        {photos.length > 0 && <Script className="mt-1 !text-[1.15rem]">Ketuk foto untuk memperbesar</Script>}
      </Reveal>

      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6">
        {items.map((src, index) => {
          const photoIndex = src ? photoCount++ : null;
          // Foto pertama selebar halaman; sisa satu ubin di akhir juga dilebarkan.
          const wide = index === 0 || (index === items.length - 1 && items.length % 2 === 0);

          return (
            <li key={`${index}-${src}`} className={wide ? 'col-span-2' : ''}>
              <Reveal className="h-full">
                <figure className={`relative bg-[#FFFDF9] p-2 pb-7 shadow-[0_14px_22px_-14px_rgba(60,45,35,0.6)] ${TILTS[index % TILTS.length]}`}>
                  <Tape
                    tone={TAPES[index % TAPES.length]}
                    className={`-top-2.5 left-1/2 -translate-x-1/2 ${index % 2 ? 'rotate-3' : '-rotate-3'}`}
                  />
                  <div className={`overflow-hidden ${wide ? 'aspect-[4/3]' : 'aspect-[3/4]'}`}>
                    {src ? (
                      <button
                        type="button"
                        onClick={() => setActiveIndex(photoIndex)}
                        className="block h-full w-full focus-visible:-outline-offset-4"
                        aria-label={`Perbesar ${altText(photoIndex)}`}
                      >
                        <img src={src} alt={altText(photoIndex)} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
                      </button>
                    ) : (
                      <Placeholder />
                    )}
                  </div>
                </figure>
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
