import { useEffect, useState } from 'react';
import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { CoupleBody, HeartTrio, RingBranch } from '../art';
import { Face, Words } from '../ui';

const clock = (seconds) => {
  const total = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

function Icon({ children, className = 'h-6 w-6' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      {children}
    </svg>
  );
}

/** Pemutar musik yang benar-benar mengendalikan lagu undangan. */
function Player({ music, photo, playerRef }) {
  const { isPlaying, toggle, audioRef } = music;
  const [time, setTime] = useState({ now: 0, total: 0 });

  const read = () => {
    const audio = audioRef.current;
    if (audio) setTime({ now: audio.currentTime, total: audio.duration || 0 });
  };

  useEffect(() => {
    if (!isPlaying) return undefined;
    const id = setInterval(() => {
      const audio = audioRef.current;
      if (audio) setTime({ now: audio.currentTime, total: audio.duration || 0 });
    }, 500);
    return () => clearInterval(id);
  }, [isPlaying, audioRef]);

  const seek = (change) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = change === 0 ? 0 : Math.min(audio.duration, audio.currentTime + change);
    read();
  };

  const progress = time.total > 0 ? (time.now / time.total) * 100 : 0;
  const control = 'flex h-11 w-11 items-center justify-center rounded-full focus-visible:!outline-white';

  return (
    <div ref={playerRef} className="mx-auto flex w-full max-w-[20.5rem] items-center gap-3 rounded-lg bg-[var(--kc-wine)] p-2 text-white">
      <img src={photo} alt="" className="h-[6.25rem] w-[6.25rem] shrink-0 rounded-[1.25rem] object-cover" />
      <div className="min-w-0 flex-1 pr-2">
        <p className="text-center text-[0.95rem] leading-tight">Click for play our music</p>
        <div aria-hidden="true" className="relative mt-2.5 h-0.5 bg-white/80">
          <span className="absolute inset-y-0 left-0 bg-[#d3dc6a]" style={{ width: `${progress}%` }} />
          <span className="absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d3dc6a]" style={{ left: `${progress}%` }} />
        </div>
        <div aria-hidden="true" className="mt-1 flex justify-between font-sans text-[0.625rem] font-normal tabular-nums">
          <span>{clock(time.now)}</span>
          <span>{clock(time.total)}</span>
        </div>
        <div className="-mb-1 flex items-center justify-center gap-1">
          <button type="button" className={control} aria-label="Ulangi lagu dari awal" onClick={() => seek(0)}>
            <Icon className="h-5 w-5"><path d="M4 4h3v16H4zM20 4v16L8 12z" /></Icon>
          </button>
          <button type="button" className={control} aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'} onClick={toggle}>
            <Icon className="h-7 w-7">{isPlaying ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M6 3l15 9-15 9z" />}</Icon>
          </button>
          <button type="button" className={control} aria-label="Maju 15 detik" onClick={() => seek(15)}>
            <Icon className="h-5 w-5"><path d="M17 4h3v16h-3zM4 4v16l12-8z" /></Icon>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Hero({ music, playerRef }) {
  const data = useContent();
  const { wanita, pria } = data.mempelai;

  return (
    <section className="kc-page !px-5 !pt-8 text-center">
      <RingBranch className="mx-auto w-full max-w-[21.5rem] text-[var(--kc-red)]" />
      <Words className="kc-script mt-6 text-[1.7rem] leading-tight text-[var(--kc-red)]">We are getting married</Words>
      <h2 className="kc-marker mx-auto mt-3 max-w-[22rem] break-words text-[2.3rem] leading-[1.15] text-[var(--kc-green)]">
        <Words as="span" step={200} className="block">{`${pria.panggilan} + ${wanita.panggilan} =`}</Words>
        <Words as="span" className="block">Love</Words>
      </h2>

      <Reveal>
        {/* Ukuran wajah dalam persen agar selalu pas di atas badan coretan. */}
        <div className="relative mx-auto mt-3 aspect-[420/500] w-full max-w-[min(25rem,58vh)]">
          <CoupleBody className="absolute inset-0 h-full w-full text-[var(--kc-red)]" />
          <HeartTrio className="absolute left-[1%] top-[4%] w-[14%] text-[var(--kc-red)]" />
          <HeartTrio className="absolute right-[1%] top-[4%] w-[14%] -scale-x-100 text-[var(--kc-red)]" />
          <div className="kc-sway absolute left-[19.5%] top-[1%] h-[28.5%] w-[27%]">
            <Face src={data.foto_kecil_pria || pria.foto} alt={`Wajah ${pria.panggilan}`} />
          </div>
          <div className="kc-sway absolute left-[53%] top-[11%] h-[27%] w-[26%] [animation-delay:-1.2s]">
            <Face girl src={data.foto_kecil_wanita || wanita.foto} alt={`Wajah ${wanita.panggilan}`} />
          </div>
        </div>
      </Reveal>

      {data.musik_url && (
        <div className="mt-5">
          <Player music={music} photo={data.foto_sampul} playerRef={playerRef} />
        </div>
      )}
    </section>
  );
}
