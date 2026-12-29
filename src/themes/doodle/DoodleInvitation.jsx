import '@fontsource/gaegu/latin-400.css';
import '@fontsource/gaegu/latin-700.css';
import './doodle.css';
import MusicButton from '../../components/ui/MusicButton';
import { useContent } from '../../context/content';
import useInvitation from '../../hooks/useInvitation';
import Nav from './Nav';
import Closing from './sections/Closing';
import Countdown from './sections/Countdown';
import Couple from './sections/Couple';
import Cover from './sections/Cover';
import Events from './sections/Events';
import GuestQr from './sections/GuestQr';
import Gallery from './sections/Gallery';
import Gift from './sections/Gift';
import Hero from './sections/Hero';
import Polaroids from './sections/Polaroids';
import SaveTheDate from './sections/SaveTheDate';
import Story from './sections/Story';
import Verse from './sections/Verse';
import Wishes from './sections/Wishes';

export default function DoodleInvitation() {
  const data = useContent();
  const { guest, opened, open, music, mainRef } = useInvitation(data.musik_url);
  const show = data.tampilkan;

  return (
    <div className="doodle min-h-screen bg-[#E4DCC2]">
      <div className="relative mx-auto min-h-screen w-full max-w-[440px] bg-krem shadow-xl">
        <Cover guest={guest} opened={opened} onOpen={open} />

        {opened && (
          <>
            <MusicButton
              isPlaying={music.isPlaying}
              onToggle={music.toggle}
              className="top-[max(0.75rem,env(safe-area-inset-top))]"
            />
            <Nav />
          </>
        )}

        <main
          ref={mainRef}
          tabIndex={-1}
          className="overflow-clip pb-24 focus-visible:outline-none"
          {...(opened ? {} : { inert: '' })}
        >
          <Hero />
          {show.mempelai && <Polaroids />}
          {show.kutipan && <Verse />}
          <SaveTheDate />
          {show.hitung_mundur && <Countdown />}
          {show.mempelai && <Couple />}
          {show.acara && <Events />}
        <GuestQr />
          {show.cerita && <Story />}
          {show.galeri && <Gallery />}
          {show.ucapan && <Wishes defaultName={guest} />}
          {show.hadiah && <Gift />}
          <Closing />
        </main>
      </div>
    </div>
  );
}
