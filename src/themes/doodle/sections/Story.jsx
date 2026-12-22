import { useEffect, useRef } from 'react';
import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Title } from '../art';
import { SmallHeart } from './art-c';

/** Menggeser hati di sepanjang garis mengikuti posisi gulir. */
function useHeartMarker() {
  const trackRef = useRef(null);
  const heartRef = useRef(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const track = trackRef.current;
      if (!track || !heartRef.current) return;
      const { top, height } = track.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - top) / height));
      heartRef.current.style.top = `${progress * 100}%`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return { trackRef, heartRef };
}

function Timeline({ chapters }) {
  const { trackRef, heartRef } = useHeartMarker();

  return (
    <div className="relative mt-10">
      <div ref={trackRef} aria-hidden="true" className="absolute bottom-0 left-[0.4rem] top-1 w-0.5 bg-marun">
        <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2">
          <SmallHeart className="h-3 w-3.5 text-marun" />
        </span>
        <span ref={heartRef} className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2">
          <SmallHeart className="h-3.5 w-4 text-marun" />
        </span>
      </div>

      <ol className="pb-6">
        {chapters.map((chapter, index) => (
          <li key={index} className="relative pb-11 pl-10 last:pb-2">
            <span aria-hidden="true" className="absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full bg-marun" />
            <Reveal>
              <h3 className="break-words text-[1.4rem] leading-tight tracking-[0.06em] text-marun">
                {chapter.judul}
              </h3>
              {chapter.waktu && (
                <p className="mt-1 text-sm tracking-[0.12em] text-zaitun">{chapter.waktu}</p>
              )}
              <p className="mt-3 break-words text-base leading-relaxed tracking-[0.04em]">{chapter.isi}</p>
              {chapter.foto && (
                <img
                  src={chapter.foto}
                  alt={chapter.judul}
                  loading="lazy"
                  className="mt-4 aspect-[4/3] w-full rounded-2xl object-cover shadow-[0_8px_18px_-10px_rgba(43,42,37,0.55)]"
                />
              )}
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Story() {
  const { cerita } = useContent();
  if (!cerita?.length) return null;

  return (
    <section id="cerita" className="py-12 pl-[10.5%] pr-[7%]">
      <Reveal className="-mr-[3.5%] text-center">
        <Title className="!text-[1.75rem]">Our Story</Title>
        <p className="mt-2 text-xs uppercase tracking-[0.35em] text-ink/55">Our Journey</p>
      </Reveal>
      <Timeline chapters={cerita} />
    </section>
  );
}
