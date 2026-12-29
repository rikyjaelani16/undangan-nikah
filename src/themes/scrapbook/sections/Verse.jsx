import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { DriedBouquet } from '../art';
import { Tape } from '../ui';

// Teks Arab untuk ayat yang paling sering dipakai; dicocokkan dari kolom sumber.
const ARABIC = [
  {
    match: /r[uū]m\D*21/i,
    text: 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُمْ مِنْ أَنْفُسِكُمْ أَزْوَاجًا لِتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِقَوْمٍ يَتَفَكَّرُونَ',
  },
  {
    match: /(z[aā]riy[aā]t|dzariyat)\D*49/i,
    text: 'وَمِنْ كُلِّ شَيْءٍ خَلَقْنَا زَوْجَيْنِ لَعَلَّكُمْ تَذَكَّرُونَ',
  },
];

export default function Verse() {
  const { pembuka } = useContent();
  if (!pembuka?.ayat) return null;

  const arabic = pembuka.arab || ARABIC.find((item) => item.match.test(pembuka.sumber || ''))?.text;

  return (
    <section aria-label="Ayat suci" className="px-6 py-12 text-center">
      <Reveal>
        <div className="sb-crumpled relative rounded-[1.75rem] px-6 pb-9 pt-12">
          <Tape tone="dot" className="-top-2.5 left-1/2 -translate-x-1/2 -rotate-3" />
          <DriedBouquet className="sb-sway mx-auto w-16" />

          {arabic && (
            <p lang="ar" dir="rtl" className="mt-6 text-[1.55rem] leading-[2.1] text-[#8A5F42]">
              {arabic}
            </p>
          )}

          <blockquote className="mx-auto mt-5 max-w-[20rem] text-[0.95rem] italic leading-relaxed">
            <p>&ldquo;{pembuka.ayat}&rdquo;</p>
          </blockquote>
          {pembuka.sumber && (
            <p className="sb-brush mt-4 text-[1.6rem] leading-none text-[#2B2522]">{pembuka.sumber}</p>
          )}
        </div>
      </Reveal>
    </section>
  );
}
