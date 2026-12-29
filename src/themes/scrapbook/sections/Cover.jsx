import { useContent } from '../../../context/content';
import { Clothespin, Daisy, DriedFlower, DriedSprig, LeafShadow, MailIcon, Sunflower } from '../art';
import { BUTTON, DateBanner, DottedHeart, Polaroid } from '../ui';
import { coupleOf, headlineDate, stringPhotos } from '../util';

// Titik gantung di tali (persen dari kotak 400x220), mengikuti lengkung tali di SVG.
const HANGERS = [
  { x: 20, y: 26.3, rot: '-7deg', delay: '0s', duration: '3.4s' },
  { x: 50, y: 36.4, rot: '2deg', delay: '-1.2s', duration: '4s' },
  { x: 80, y: 26.3, rot: '8deg', delay: '-2.1s', duration: '3.7s' },
];

/** Tali goni dengan tiga polaroid berjepit kayu dan bunga kering di kedua ujungnya. */
export function PhotoString({ photos, names }) {
  return (
    <div className="relative mx-auto aspect-[400/220] w-full max-w-[25rem]">
      <svg aria-hidden="true" viewBox="0 0 400 220" className="sb-string absolute inset-0 h-full w-full overflow-visible" fill="none">
        <path d="M20 30Q200 130 380 30" stroke="#9C7652" strokeWidth="3.400" strokeLinecap="round" />
        <path d="M20 30Q200 130 380 30" stroke="#D9C09C" strokeWidth="1.400" strokeDasharray="2 3.500" strokeLinecap="round" />
      </svg>

      {photos.map((photo, index) => {
        const hanger = HANGERS[index];
        return (
          <div
            key={index}
            className="sb-swing absolute w-[27%]"
            style={{
              left: `${hanger.x - 13.5}%`,
              top: `${hanger.y - 3}%`,
              '--sb-rot': hanger.rot,
              '--sb-delay': hanger.delay,
              '--sb-dur': hanger.duration,
            }}
          >
            <Polaroid
              src={photo.src}
              alt={index === 1 ? `Foto ${names}` : `Foto ${photo.label || 'mempelai'}`}
              label={photo.label}
              className="mt-3"
            />
            <Clothespin className="absolute left-1/2 top-0 w-[15%] -translate-x-1/2 -translate-y-[38%] drop-shadow-[0_2px_1px_rgba(60,45,35,0.3)]" />
          </div>
        );
      })}

      {/* Bunga kering di kedua ujung tali. */}
      <DriedSprig className="sb-sway absolute -left-[3%] -top-[16%] w-[13%] -rotate-[30deg]" />
      <Sunflower stem={false} className="sb-float absolute -left-[4%] -top-[4%] w-[17%]" />
      <Daisy stem={false} className="absolute left-[7%] top-[10%] w-[9%]" />
      <DriedSprig className="sb-sway absolute -right-[3%] -top-[16%] w-[13%] -scale-x-100 rotate-[30deg]" />
      <Sunflower stem={false} className="sb-float absolute -right-[3%] -top-[3%] w-[15%] [animation-delay:-2s]" />
      <Daisy stem={false} className="absolute right-[8%] top-[11%] w-[10%] rotate-12" />
    </div>
  );
}

export default function Cover({ guest, opened, onOpen }) {
  const data = useContent();
  const names = coupleOf(data).join(' & ');

  const handleOpen = () => {
    window.scrollTo(0, 0);
    onOpen();
  };

  return (
    <section
      aria-label="Sampul undangan"
      {...(opened ? { inert: '' } : {})}
      className={`sb-cover sb-paper fixed inset-0 z-40 mx-auto w-full max-w-[480px] overflow-y-auto overflow-x-hidden text-center ${
        opened ? 'sb-cover-open pointer-events-none' : ''
      }`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <LeafShadow className="sb-leaves absolute -inset-[8%] h-[116%] w-[116%] text-[#3B3A2C]" />
      </div>

      <div className="relative flex min-h-full flex-col items-center justify-center px-5 py-[4vh]">
        <DriedFlower className="sb-sway w-10" />
        <p className="sb-hand mt-1 text-[1.6rem] leading-none text-[#8A5F42]">The Wedding of</p>

        <div className="mt-[3.5vh] w-full">
          <PhotoString photos={stringPhotos(data)} names={names} />
        </div>

        <h1 className="sb-brush mt-[1.5vh] max-w-full break-words px-2 text-[clamp(2.8rem,13vw,3.6rem)] leading-[1.05] text-[#2B2522]">
          {names}
        </h1>

        {headlineDate(data) && <DateBanner className="mt-[2.2vh]">{headlineDate(data)}</DateBanner>}

        <DottedHeart className="mt-[2.5vh]" />

        <p className="mt-[2.5vh] text-[0.9rem] tracking-wide text-[#6B5E57]">Kepada Yth. Bapak/Ibu/Saudara/i</p>
        <p className="sb-hand mt-1 max-w-full break-words text-[1.9rem] font-bold leading-tight text-[#2B2522]">
          {guest || 'Tamu Undangan'}
        </p>
        <p className="mt-1 text-[0.78rem] text-[#6B5E57]/90">Mohon maaf bila ada kesalahan penulisan nama/gelar</p>

        <button type="button" onClick={handleOpen} className={`${BUTTON} mt-[3.5vh] shrink-0`}>
          <MailIcon className="h-5 w-5" />
          Buka Undangan
        </button>
      </div>
    </section>
  );
}
