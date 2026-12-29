import { useEffect, useState } from 'react';
import { useContent } from '../../../context/content';
import { formatDotDate } from '../../../lib/date';
import Curtain from '../art/Curtain';
import { Icon } from '../art/Motifs';
import ToileScene from '../art/Scene';
import { prefersReducedMotion, usePointerParallax } from '../motion';

// Lama tirai menutup sebelum isi undangan ditukar, dan sebelum sampul dilepas sepenuhnya.
const SWAP_AFTER = 1300;
const DONE_AFTER = 3100;

export default function Cover({ guest, opened, onOpen }) {
  const data = useContent();
  const { wanita, pria } = data.mempelai;
  const [reduce] = useState(prefersReducedMotion);
  const [introOpen, setIntroOpen] = useState(reduce);
  const [swapped, setSwapped] = useState(false);
  const [gone, setGone] = useState(false);
  const sceneRef = usePointerParallax(!opened);

  // Tirai terbuka sendiri sesaat setelah halaman dimuat.
  useEffect(() => {
    if (introOpen) return undefined;
    const timer = setTimeout(() => setIntroOpen(true), 750);
    return () => clearTimeout(timer);
  }, [introOpen]);

  // Setelah tombol: tirai menutup, sampul diganti isi undangan, lalu tirai terbuka lagi.
  useEffect(() => {
    if (!opened) return undefined;
    const swap = setTimeout(() => setSwapped(true), reduce ? 0 : SWAP_AFTER);
    const done = setTimeout(() => setGone(true), reduce ? 50 : DONE_AFTER);
    return () => {
      clearTimeout(swap);
      clearTimeout(done);
    };
  }, [opened, reduce]);

  const closed = !introOpen || (opened && !swapped);
  const initials = [wanita.panggilan, pria.panggilan].map((name) => name?.charAt(0) || '').filter(Boolean).join(' & ');

  const handleOpen = () => {
    window.scrollTo(0, 0);
    onOpen();
  };

  return (
    <section
      aria-label="Sampul undangan"
      {...(opened ? { inert: '' } : {})}
      className={`fixed inset-0 z-40 mx-auto w-full max-w-[480px] overflow-hidden ${opened ? 'pointer-events-none' : ''} ${
        gone ? 'invisible' : ''
      }`}
    >
      {!swapped && (
        <ToileScene play={introOpen} sceneRef={sceneRef}>
          <div className="relative z-10 flex h-full flex-col items-center overflow-y-auto px-6 pb-10 pt-[clamp(4.25rem,12.5vh,7.5rem)] text-center">
            <p className="ps-in ps-cover-line font-display text-[clamp(1.05rem,2.6vh,1.3rem)] italic tracking-[0.08em] text-[#7A2E3A]" style={{ '--delay': '1.3s' }}>
              The Wedding of
            </p>
            <h1 className="ps-in ps-names ps-script mt-[0.6vh] max-w-full break-words text-[clamp(3rem,8.6vh,4.6rem)] leading-[1.02] text-[#7A2E3A]" style={{ '--delay': '1.55s' }}>
              <span className="block">{wanita.panggilan}</span>
              <span className="block text-[0.6em] leading-[0.9] text-[#A85567]">&amp;</span>
              <span className="block">{pria.panggilan}</span>
            </h1>

            <div className="ps-in ps-guest relative mt-[2.2vh] flex flex-col items-center px-8 py-3" style={{ '--delay': '2.1s' }}>
              <p className="font-sans text-[0.68rem] uppercase tracking-[0.3em] text-[#4F6B4C]">Kepada Yth.</p>
              <p className="mt-0.5 text-[0.9rem] text-[#4A3A33]">Bapak/Ibu/Saudara/i</p>
              <p className="mt-1 max-w-[18rem] break-words font-display text-[1.45rem] font-semibold leading-tight text-[#4A3A33]">
                {guest || 'Tamu Undangan'}
              </p>
              <button type="button" onClick={handleOpen} className="ps-btn mt-3">
                <Icon name="mail" />
                Buka Undangan
              </button>
            </div>
          </div>
        </ToileScene>
      )}

      <Curtain closed={closed} initials={initials} date={formatDotDate(data.tanggal)} />
    </section>
  );
}
