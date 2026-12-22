import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Title } from '../art';
import { Rings } from './art-a';

export default function Verse() {
  const { pembuka } = useContent();
  if (!pembuka.ayat) return null;

  return (
    <section aria-label="Ayat" className="px-7 pt-16 text-center">
      <Reveal>
        <Rings className="mx-auto w-28" />
        <Title className="mt-8">Forever &amp; Always</Title>
      </Reveal>
      <Reveal className="mt-7">
        <blockquote className="mx-auto max-w-[22rem] text-[0.95rem] leading-[1.7] tracking-[0.03em] text-zaitun">
          <p>
            &quot;{pembuka.ayat}&quot;{pembuka.sumber && ` (${pembuka.sumber})`}
          </p>
        </blockquote>
      </Reveal>
    </section>
  );
}
