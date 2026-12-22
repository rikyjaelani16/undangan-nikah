import { useContent } from '../../../context/content';
import { Daisy, Sparkles } from '../art';
import { Bow, HeartPhoto } from './art-a';

export default function Cover({ guest, opened, onOpen }) {
  const data = useContent();
  const { wanita, pria } = data.mempelai;

  const handleOpen = () => {
    window.scrollTo(0, 0);
    onOpen();
  };

  return (
    <section
      aria-label="Sampul undangan"
      {...(opened ? { inert: '' } : {})}
      className={`dd-cover fixed inset-0 z-40 mx-auto w-full max-w-[440px] overflow-y-auto overflow-x-hidden bg-krem text-center ${
        opened ? 'dd-cover-open pointer-events-none' : ''
      }`}
    >
      <div className="flex min-h-full flex-col items-center justify-center px-6 py-6">
        <Bow className="w-[min(52%,25vh)]" />

        <p className="mt-[3.5vh] pl-[0.45em] text-base font-bold uppercase tracking-[0.45em] text-marun">
          The Wedding Of
        </p>
        <h1 className="mt-[2.5vh] break-words text-[2rem] font-bold leading-tight tracking-[0.01em] text-zaitun">
          {wanita.panggilan} &amp; {pria.panggilan}
        </h1>

        <div className="relative mt-[3vh] w-full">
          <div className="mx-auto w-[min(60%,32vh)]">
            <HeartPhoto src={data.foto_doodle_sampul || data.foto_sampul} alt={`Foto ${wanita.panggilan} dan ${pria.panggilan}`} />
          </div>
          <Sparkles className="dd-twinkle absolute bottom-[12%] left-[5%] w-[11%]" />
          <Daisy className="absolute -bottom-[5%] left-[10%] w-[8.5%]" />
          <Sparkles className="dd-twinkle absolute bottom-[24%] right-[5%] w-[11%] -scale-x-100" />
          <Daisy className="absolute bottom-[3%] right-[7%] w-[9%] rotate-12" />
        </div>

        <p className="mt-[6vh] text-base tracking-[0.08em] text-zaitun">Dear,</p>
        <p className="mt-1 max-w-full break-words text-[1.45rem] font-bold leading-snug tracking-wide text-zaitun">
          {guest || 'Tamu Undangan'}
        </p>

        <button type="button" onClick={handleOpen} className="d-btn mt-[5vh] shrink-0 text-[1.05rem]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="M3 7l9 6 9-6" />
          </svg>
          Open Invitation
        </button>
      </div>
    </section>
  );
}
