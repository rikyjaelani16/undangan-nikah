import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { BatikFrame, MegaMendung } from '../art/Motifs';

export default function Verse() {
  const { pembuka } = useContent();
  if (!pembuka?.ayat) return null;

  return (
    <section aria-label="Ayat" className="ps-paper px-6 pb-16 pt-4 text-center">
      <Reveal>
        <BatikFrame>
          <MegaMendung className="mx-auto w-20" fg="#6E8F6A" bg="#FBF7EE" />
          <blockquote className="mx-auto mt-5 max-w-[21rem] text-[1.2rem] italic leading-[1.65] text-[#4A3A33]">
            <p>&ldquo;{pembuka.ayat}&rdquo;</p>
          </blockquote>
          {pembuka.sumber && <p className="ps-eyebrow mt-5 !text-[#7A2E3A]">{pembuka.sumber}</p>}
        </BatikFrame>
      </Reveal>
    </section>
  );
}
