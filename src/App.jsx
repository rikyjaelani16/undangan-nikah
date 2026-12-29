import { useContent } from './context/content';
import useInvitation from './hooks/useInvitation';
import MusicButton from './components/ui/MusicButton';
import FallingPetals from './components/ui/FallingPetals';
import Cover from './components/sections/Cover';
import Opening from './components/sections/Opening';
import Couple from './components/sections/Couple';
import Story from './components/sections/Story';
import Countdown from './components/sections/Countdown';
import PhotoBand from './components/sections/PhotoBand';
import Events from './components/sections/Events';
import GuestQr from './components/sections/GuestQr';
import Gallery from './components/sections/Gallery';
import Gift from './components/sections/Gift';
import Wishes from './components/sections/Wishes';
import Closing from './components/sections/Closing';

export default function App() {
  const data = useContent();
  const { guest, opened, open, music, mainRef } = useInvitation(data.musik_url);
  const show = data.tampilkan;

  return (
    <div className="lg:flex">
      <aside className="sticky top-0 hidden h-screen flex-1 lg:block" aria-hidden="true">
        <img src={data.foto_sampul} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-ink/20" />
      </aside>

      <div className="relative mx-auto w-full max-w-[440px] bg-paper shadow-xl lg:mx-0 lg:shrink-0">
        <Cover guest={guest} opened={opened} onOpen={open} />
        <FallingPetals />

        {opened && <MusicButton isPlaying={music.isPlaying} onToggle={music.toggle} />}

        <main
          ref={mainRef}
          tabIndex={-1}
          className="focus-visible:outline-none"
          {...(opened ? {} : { inert: '' })}
        >
          <Opening />
          {show.kutipan && <PhotoBand quote={{ teks: data.pembuka.ayat, sumber: data.pembuka.sumber }} position="50% 12%" />}
          {show.mempelai && <Couple />}
          {show.hitung_mundur && <Countdown />}
          {show.cerita && <Story />}
          {show.acara && <Events />}
          <GuestQr />
          {show.galeri && <Gallery />}
          {show.hadiah && <Gift />}
          {show.ucapan && <Wishes defaultName={guest} />}
          <Closing />
        </main>
      </div>
    </div>
  );
}
