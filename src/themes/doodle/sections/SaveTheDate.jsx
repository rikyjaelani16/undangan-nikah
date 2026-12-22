import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { buildIcs, downloadIcs } from '../../../lib/calendar';
import { formatLongDate } from '../../../lib/date';
import { Title } from '../art';
import { DayHeart } from './art-b';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/** "2025-04-20" menjadi { year, month, day }; null bila bukan tanggal yang ada. */
function parseDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])];
  const date = new Date(Date.UTC(year, month, day));
  return date.getUTCMonth() === month && date.getUTCDate() === day ? { year, month, day } : null;
}

export default function SaveTheDate() {
  const { tanggal, acara, lokasi, zona_waktu: timezone, mempelai } = useContent();
  const event = acara?.[0];
  const date = parseDate(event?.tanggal) ?? parseDate(tanggal);
  if (!date) return null;

  const { year, month } = date;
  const blanks = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const total = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month, 1))
  );

  // Semua tanggal acara di bulan ini ditandai hati.
  const marked = new Set(
    [date, ...(acara ?? []).map((item) => parseDate(item.tanggal))]
      .filter((item) => item && item.year === year && item.month === month)
      .map((item) => item.day)
  );

  const couple = [mempelai?.wanita?.panggilan, mempelai?.pria?.panggilan].filter(Boolean).join(' & ');
  const ics = buildIcs({ event, offset: timezone?.offset, location: lokasi, couple });

  return (
    <section className="px-[8%] pb-12 pt-14 text-center">
      <Reveal>
        <Title>Save The Date</Title>

        <div className="relative mt-14 rounded-[2.25rem] border-2 border-marun px-3 pb-5 pt-11">
          <p className="absolute left-1/2 top-0 min-w-[7.5rem] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-marun px-8 py-2.5 text-xl tracking-[0.08em] text-krem shadow-[0_6px_12px_-8px_rgba(43,42,37,0.6)]">
            {monthName}
          </p>

          <p className="sr-only">Hari pernikahan: {formatLongDate(event?.tanggal || tanggal)}</p>

          <div aria-hidden="true" className="grid grid-cols-7 gap-y-1.5 tabular-nums">
            {WEEKDAYS.map((day) => (
              <span key={day} className="pb-2 text-base font-bold tracking-wide text-marun">
                {day}
              </span>
            ))}
            {Array.from({ length: blanks }, (_, index) => (
              <span key={`blank-${index}`} />
            ))}
            {Array.from({ length: total }, (_, index) => {
              const day = index + 1;
              const special = marked.has(day);
              return (
                <span key={day} className="relative flex h-10 items-center justify-center text-[1.05rem]">
                  {special && (
                    <DayHeart className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-[46%] text-marun" />
                  )}
                  <span className={`relative ${special ? 'font-bold text-krem' : ''}`}>{day}</span>
                </span>
              );
            })}
          </div>
        </div>

        {ics && (
          <button
            type="button"
            className="d-btn mt-10 min-w-[13rem]"
            onClick={() => downloadIcs(ics, 'undangan-pernikahan.ics')}
          >
            Add to Calendar
          </button>
        )}
      </Reveal>
    </section>
  );
}
