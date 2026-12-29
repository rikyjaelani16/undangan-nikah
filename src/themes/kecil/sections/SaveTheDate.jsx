import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { formatLongDate } from '../../../lib/date';
import { FrameBottom, FrameCrest, FrameTop, Heart, Rings, Sparkles } from '../art';
import { Words } from '../ui';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const monthFormat = new Intl.DateTimeFormat('id-ID', { month: 'long', timeZone: 'UTC' });

/** "2025-04-20" menjadi Date UTC; null bila bukan tanggal yang ada. */
function parseDate(iso) {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(iso ?? '') ? new Date(`${iso}T00:00:00Z`) : null;
  return date && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? date : null;
}

export default function SaveTheDate() {
  const { tanggal, acara = [] } = useContent();
  const date = parseDate(acara[0]?.tanggal) ?? parseDate(tanggal);
  if (!date) return null;

  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const blanks = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const total = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  // Semua hari acara di bulan ini ditandai hati.
  const marked = new Set(
    [date, ...acara.map((item) => parseDate(item.tanggal))]
      .filter((item) => item && item.getUTCFullYear() === year && item.getUTCMonth() === month)
      .map((item) => item.getUTCDate())
  );

  return (
    <section className="kc-page !px-5 text-center">
      <div className="relative mx-auto w-full max-w-[24rem]">
        <Rings className="absolute -top-2 left-0 w-[15%] text-[var(--kc-green)] opacity-70" />
        <Words as="h2" step={200} className="kc-marker whitespace-nowrap text-[clamp(2rem,10.5vw,2.7rem)] leading-tight text-[var(--kc-red)]">
          Save the date!
        </Words>
        <Sparkles className="absolute -top-2 right-0 w-[8%] text-[var(--kc-red)]" />
      </div>

      <Reveal>
        <div className="mx-auto mt-6 w-full max-w-[24rem] text-[var(--kc-red)]">
          <FrameCrest className="mx-auto -mb-[7px] block w-[46%]" />
          <div className="border-[6px] border-current px-3 pb-3 pt-3">
            <FrameTop className="mx-auto block w-[92%]" />
            <p className="kc-marker mt-2 text-[2.2rem] leading-tight text-[var(--kc-green)]">{monthFormat.format(date)}</p>
            <p className="sr-only">Hari pernikahan: {formatLongDate(date.toISOString().slice(0, 10))}</p>

            <div aria-hidden="true" className="mt-3 grid grid-cols-7 gap-y-1 text-[1.1rem] tabular-nums text-[var(--kc-green)]">
              {WEEKDAYS.map((day) => (
                <span key={day} className="pb-1">{day}</span>
              ))}
              {Array.from({ length: blanks }, (_, index) => (
                <span key={`kosong-${index}`} />
              ))}
              {Array.from({ length: total }, (_, index) => {
                const day = index + 1;
                return (
                  <span key={day} className="relative flex h-9 items-center justify-center">
                    {marked.has(day) && (
                      <Heart className="absolute left-1/2 top-1/2 h-9 w-10 -translate-x-1/2 -translate-y-[46%] text-[var(--kc-red)]" />
                    )}
                    <span className={`relative ${marked.has(day) ? 'text-white' : ''}`}>{day}</span>
                  </span>
                );
              })}
            </div>
            <FrameBottom className="mx-auto mt-2 block w-[94%]" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
