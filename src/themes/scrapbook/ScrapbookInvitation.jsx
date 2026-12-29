import '@fontsource/caveat-brush/latin-400.css';
import '@fontsource/caveat/latin-400.css';
import '@fontsource/caveat/latin-700.css';
import './scrapbook.css';
import MusicButton from '../../components/ui/MusicButton';
import { useContent } from '../../context/content';
import useInvitation from '../../hooks/useInvitation';
import { LeafShadow } from './art';
import Nav from './Nav';
import Closing from './sections/Closing';
import Countdown from './sections/Countdown';
import Couple from './sections/Couple';
import Cover from './sections/Cover';
import Dresscode from './sections/Dresscode';
import Events from './sections/Events';
import GuestQr from './sections/GuestQr';
import Gallery from './sections/Gallery';
import Gift from './sections/Gift';
import Hero from './sections/Hero';
import Story from './sections/Story';
import Verse from './sections/Verse';
import Wishes from './sections/Wishes';

export default function ScrapbookInvitation() {
  const data = useContent();
  const { guest, opened, open, music, mainRef } = useInvitation(data.musik_url);
  const show = data.tampilkan;

  return (
    <div className="scrapbook min-h-screen bg-[#DDD2C4] font-sans">
      <div className="sb-paper relative mx-auto min-h-screen w-full max-w-[480px] shadow-[0_0_60px_-20px_rgba(60,45,35,0.45)]">
        {/* Bayangan daun tetap di tempat saat halaman digulir. */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-y-0 left-1/2 z-0 w-full max-w-[480px] -translate-x-1/2 overflow-hidden">
          <LeafShadow className="sb-leaves absolute -inset-[8%] h-[116%] w-[116%] text-[#3B3A2C]" />
        </div>

        <Cover guest={guest} opened={opened} onOpen={open} />

        {opened && (
          <>
            <MusicButton
              isPlaying={music.isPlaying}
              onToggle={music.toggle}
              className="bottom-[max(1rem,env(safe-area-inset-bottom))] max-[379px]:bottom-[calc(max(1rem,env(safe-area-inset-bottom))+3.75rem)] !right-auto left-[max(0.75rem,calc(50%-228px))] !h-12 !w-12 !border-[3px] !border-[#F2ECE4] !bg-[#5A4A42] !text-white hover:!bg-[#3F332D]"
            />
            <Nav />
          </>
        )}

        <main
          ref={mainRef}
          tabIndex={-1}
          className="relative z-10 overflow-clip pb-28 focus-visible:outline-none"
          {...(opened ? {} : { inert: '' })}
        >
          <Hero />
          {show.kutipan && <Verse />}
          {show.mempelai && <Couple />}
          {show.hitung_mundur && <Countdown />}
          {show.acara && <Events />}
          <GuestQr />
          {show.cerita && <Story />}
          {show.busana && <Dresscode />}
          {show.galeri && <Gallery />}
          {show.hadiah && <Gift />}
          {show.ucapan && <Wishes defaultName={guest} />}
          <Closing />
        </main>
      </div>
    </div>
  );
}
