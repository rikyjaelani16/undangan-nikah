import '@fontsource/pinyon-script/latin-400.css';
import './pasundan.css';
import MusicButton from '../../components/ui/MusicButton';
import { useContent } from '../../context/content';
import useInvitation from '../../hooks/useInvitation';
import Nav from './Nav';
import Busana from './sections/Busana';
import Closing from './sections/Closing';
import Countdown from './sections/Countdown';
import Couple from './sections/Couple';
import Cover from './sections/Cover';
import Events from './sections/Events';
import GuestQr from './sections/GuestQr';
import Gallery from './sections/Gallery';
import Gift from './sections/Gift';
import Opening from './sections/Opening';
import Story from './sections/Story';
import Verse from './sections/Verse';
import Wishes from './sections/Wishes';

export default function PasundanInvitation() {
  const data = useContent();
  const { guest, opened, open, music, mainRef } = useInvitation(data.musik_url);
  const show = data.tampilkan;

  return (
    <div className="pasundan min-h-screen">
      <div className="relative mx-auto min-h-screen w-full max-w-[480px] bg-[#F3EEE2] shadow-[0_0_60px_-10px_rgba(74,58,51,0.35)]">
        <Cover guest={guest} opened={opened} onOpen={open} />

        {opened && (
          <>
            <MusicButton
              isPlaying={music.isPlaying}
              onToggle={music.toggle}
              className="top-[max(0.75rem,env(safe-area-inset-top))] !border-[#C9A86A] !bg-[#7A2E3A]/90 !text-[#F8F1E4] hover:!bg-[#642430]"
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
          <Opening />
          {show.kutipan && <Verse />}
          {show.hitung_mundur && <Countdown />}
          {show.mempelai && <Couple />}
          {show.acara && <Events />}
        <GuestQr />
          {show.busana && <Busana />}
          {show.cerita && <Story />}
          {show.galeri && <Gallery />}
          {show.hadiah && <Gift />}
          {show.ucapan && <Wishes defaultName={guest} />}
          <Closing />
        </main>
      </div>
    </div>
  );
}
