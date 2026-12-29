import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import useCountdown from '../../../hooks/useCountdown';
import { buildIcs, downloadIcs } from '../../../lib/calendar';
import { formatLongDate } from '../../../lib/date';
import { CalendarIcon, Rings } from '../art';
import { BUTTON, Script } from '../ui';
import { coupleOf } from '../util';

export default function Countdown() {
  const data = useContent();
  const countdown = useCountdown();
  if (!countdown) return null;

  const { event, upcoming, today, days, hours, minutes, seconds } = countdown;
  const pad = (value) => String(value).padStart(2, '0');
  const parts = [
    ['Hari', days],
    ['Jam', pad(hours)],
    ['Menit', pad(minutes)],
    ['Detik', pad(seconds)],
  ];
  const ics = buildIcs({
    event,
    offset: data.zona_waktu?.offset,
    location: data.lokasi,
    couple: coupleOf(data).join(' & '),
  });

  return (
    <section aria-label="Hitung mundur" className="px-6 py-12 text-center">
      <Reveal>
        <Rings className="sb-float mx-auto w-20" />
        <p className="sb-brush mt-4 text-[clamp(2.4rem,11vw,3rem)] leading-[1.05] text-[#2B2522]">
          {formatLongDate(event.tanggal).replace(/^(\S+,)\s/, '$1\n')
            .split('\n')
            .map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
        </p>

        {upcoming ? (
          <>
            <Script className="mt-6">Hitung Mundur {event.nama || 'Acara'}</Script>
            {/* role="timer" tidak diumumkan tiap detik oleh pembaca layar. */}
            <div role="timer" className="mx-auto mt-4 grid max-w-[22rem] grid-cols-4 gap-2.5">
              {parts.map(([label, value]) => (
                <div
                  key={label}
                  className="flex aspect-square flex-col items-center justify-center rounded-2xl bg-[#5A4A42] text-white shadow-[0_10px_18px_-10px_rgba(43,37,34,0.8)]"
                >
                  <span className="sb-brush text-[2rem] tabular-nums leading-none">{value}</span>
                  <span className="mt-1 text-[0.8rem] tracking-wide text-white/85">{label}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="mx-auto mt-6 max-w-[20rem]">
            <Script>
              {today ? 'Alhamdulillah, hari bahagia telah tiba' : 'Alhamdulillah, acara telah berlangsung'}
            </Script>
            <p className="mt-2 text-[0.95rem] leading-relaxed">
              {today
                ? 'Kami menantikan kehadiran dan doa restu Anda.'
                : 'Terima kasih atas doa dan restu yang telah diberikan.'}
            </p>
          </div>
        )}

        {upcoming && ics && (
          <button
            type="button"
            className={`${BUTTON} mt-7 w-full max-w-[22rem]`}
            onClick={() => downloadIcs(ics, 'undangan-pernikahan.ics')}
          >
            <CalendarIcon className="h-5 w-5" />
            Simpan Acara ke Kalender
          </button>
        )}
      </Reveal>
    </section>
  );
}
