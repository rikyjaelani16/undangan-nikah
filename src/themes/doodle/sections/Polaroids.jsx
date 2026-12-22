import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { HeartLine, Hearts } from '../art';

const initial = (person) => person.panggilan?.trim().charAt(0).toUpperCase() || '♡';

function Polaroid({ person, tone, className }) {
  return (
    <figure className={`absolute aspect-[166/204] bg-[#fffdf8] p-[2%] shadow-[0_8px_16px_-6px_rgba(43,42,37,0.4)] ${className}`}>
      <div className={`flex aspect-[156/150] w-full items-center justify-center overflow-hidden ${tone}`}>
        {person.foto ? (
          <img src={person.foto} alt={`Foto ${person.nama}`} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span aria-hidden="true" className="text-6xl font-bold text-krem">
            {initial(person)}
          </span>
        )}
      </div>
    </figure>
  );
}

export default function Polaroids() {
  const { mempelai } = useContent();
  const { wanita, pria } = mempelai;

  return (
    <section aria-label="Foto mempelai" className="pt-20">
      <Reveal>
        <div className="relative aspect-[576/320] w-full">
          <svg aria-hidden="true" viewBox="0 0 576 320" preserveAspectRatio="none" className="absolute inset-0 h-full w-full text-marun" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round">
            <path vectorEffect="non-scaling-stroke" d="M10 122C36 82 72 66 128 63C200 60 250 104 298 144C340 182 380 248 446 246C500 244 536 218 568 202" />
          </svg>
          <Polaroid person={wanita} tone="bg-zaitun" className="left-[19.5%] top-[7%] w-[29%] -rotate-6" />
          <Polaroid person={pria} tone="bg-marun" className="left-[50%] top-[19%] w-[29%] rotate-[17deg]" />
          <Hearts className="absolute left-[77%] top-0 w-[9%]" />
          <Hearts className="absolute left-[8%] top-[73%] w-[9%] -scale-x-100" />
        </div>

        <p className="relative ml-[18%] mt-1 flex w-max -rotate-6 items-center gap-3 text-[1.65rem] font-bold tracking-[0.18em] text-marun">
          <span>
            {initial(wanita)} + {initial(pria)} =
          </span>
          <HeartLine className="h-9 w-9 -translate-y-2 rotate-12" />
          <span className="sr-only">cinta</span>
        </p>
      </Reveal>
    </section>
  );
}
