import { useContent } from '../../../context/content';
import useCutout from '../../../hooks/useCutout';
import { Heart } from '../art';
import { Words } from '../ui';

// Posisi dalam persen terhadap area foto.
const HEARTS = [
  { at: 'left-[14%] top-[2%] w-[7%] rotate-[12deg]', color: 'text-[#9b2027]', outline: true },
  { at: 'left-[7%] top-[14%] w-[7%] -rotate-[16deg]', color: 'text-[#9b2027]/70', outline: true },
  { at: 'left-[51%] top-[4%] w-[8%] rotate-[6deg]', color: 'text-[#9b2027]' },
  { at: 'left-[62%] -top-[3%] w-[7.5%] rotate-[14deg]', color: 'text-white', outline: true },
  { at: 'left-[78%] top-[3%] w-[5%] rotate-[4deg]', color: 'text-white' },
  { at: 'left-[80%] top-[22%] w-[5%] rotate-[12deg]', color: 'text-[#9b2027]', outline: true },
  { at: 'left-[85%] top-[32%] w-[7%] rotate-[14deg]', color: 'text-[#9b2027]', outline: true },
  { at: 'left-[1%] top-[40%] w-[7%] -rotate-[18deg]', color: 'text-[#9b2027]' },
];

function CoverPhoto({ src, alt }) {
  const cutout = useCutout(src);
  if (cutout) {
    return <img src={src} alt={alt} className="kc-sticker h-full w-full object-contain object-bottom" />;
  }
  return (
    <img
      src={src}
      alt={alt}
      className="mx-auto h-full w-[82%] rounded-[46%_54%_8%_8%/38%_44%_6%_6%] border-[9px] border-[#74101d] object-cover object-[50%_25%]"
    />
  );
}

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
      className={`kc-cover fixed inset-0 z-40 mx-auto w-full max-w-[440px] overflow-y-auto overflow-x-hidden bg-[var(--kc-paper)] ${
        opened ? 'kc-cover-open pointer-events-none' : ''
      }`}
    >
      <div className="flex min-h-full flex-col items-center justify-between px-6 pb-[max(2.5rem,8vh)] pt-[5vh]">
        <Words className="kc-marker text-center text-[1.15rem] !tracking-[0.04em]">You&apos;ve Got Mail From</Words>

        <h1 className="kc-brush mt-[4vh] w-full max-w-[21rem] text-[clamp(2.75rem,14vw,3.75rem)] leading-[1.05] text-[var(--kc-wine)]">
          <Words as="span" className="block pl-[6%]">{pria.panggilan}</Words>
          <Words as="span" className="block break-words pl-[20%]">{`& ${wanita.panggilan}`}</Words>
        </h1>

        <div className="relative mt-[4vh] h-[min(46vh,25rem)] w-full max-w-[24rem] shrink-0">
          {HEARTS.map(({ at, color, outline }, index) => (
            <span key={at} className={`absolute ${at}`}>
              <span className="kc-pop block" style={{ animationDelay: `${0.9 + index * 0.08}s` }}>
                <Heart outline={outline} className={`h-auto w-full ${color}`} />
              </span>
            </span>
          ))}
          <div className="absolute inset-x-0 bottom-0 top-[15%]">
            <CoverPhoto
              src={data.foto_kecil_sampul || data.foto_sampul}
              alt={`Foto ${pria.panggilan} dan ${wanita.panggilan}`}
            />
          </div>
        </div>

        {guest && (
          <p className="mt-[3vh] max-w-full break-words text-center leading-tight">
            Kepada Yth.
            <span className="mt-0.5 block text-[1.35rem] text-[var(--kc-red)]">{guest}</span>
          </p>
        )}

        <button type="button" onClick={handleOpen} className="kc-btn kc-pulse mt-[3.5vh] shrink-0 text-[1.1rem]">
          Open Invitation
        </button>
      </div>
    </section>
  );
}
