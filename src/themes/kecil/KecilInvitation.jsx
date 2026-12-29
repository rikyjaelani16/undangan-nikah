import '@fontsource/gaegu/latin-700.css';
import '@fontsource/mansalva/latin-400.css';
import '@fontsource/covered-by-your-grace/latin-400.css';
import '@fontsource/damion/latin-400.css';
import '@fontsource/kalam/latin-700.css';
import './kecil.css';
import { useEffect, useRef, useState } from 'react';
import MusicButton from '../../components/ui/MusicButton';
import { useContent } from '../../context/content';
import useInvitation from '../../hooks/useInvitation';
import Believe from './sections/Believe';
import Couple from './sections/Couple';
import Cover from './sections/Cover';
import { Timeline, Venue } from './sections/Events';
import Finale, { Families } from './sections/Finale';
import Gifts from './sections/Gifts';
import GuestQr from './sections/GuestQr';
import Hero from './sections/Hero';
import Rsvp from './sections/Rsvp';
import SaveTheDate from './sections/SaveTheDate';
import Story from './sections/Story';

export default function KecilInvitation() {
  const data = useContent();
  const { guest, opened, open, music, mainRef } = useInvitation(data.musik_url);
  const show = data.tampilkan;
  const playerRef = useRef(null);
  const [playerVisible, setPlayerVisible] = useState(true);

  // Tombol musik melayang hanya muncul setelah pemutar di halaman pertama terlewati.
  useEffect(() => {
    if (!playerRef.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => setPlayerVisible(entry.isIntersecting));
    observer.observe(playerRef.current);
    return () => observer.disconnect();
  }, [data.musik_url, opened]);

  return (
    <div className="kecil min-h-screen bg-[#d8ceb7]">
      <div className="relative mx-auto min-h-screen w-full max-w-[440px] bg-[var(--kc-paper)]">
        <Cover guest={guest} opened={opened} onOpen={open} />
        {opened && data.musik_url && !playerVisible && <MusicButton isPlaying={music.isPlaying} onToggle={music.toggle} />}

        <main
          ref={mainRef}
          tabIndex={-1}
          className="overflow-clip focus-visible:outline-none"
          {...(opened ? {} : { inert: '' })}
        >
          {/* Isi baru dipasang saat dibuka, supaya animasi kata terlihat oleh tamu. */}
          <div key={opened ? 'buka' : 'tutup'}>
            <Hero music={music} playerRef={playerRef} />
            <Believe />
            <SaveTheDate />
            {show.mempelai && <Couple />}
            {show.acara && <Venue />}
            {show.acara && <Timeline />}
            <GuestQr />
            {show.hadiah && <Gifts />}
            {show.cerita && <Story />}
            {show.ucapan && <Rsvp defaultName={guest} />}
            {show.turut_mengundang && <Families />}
            <Finale />
          </div>
        </main>
      </div>
    </div>
  );
}
