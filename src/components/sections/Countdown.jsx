import useCountdown from '../../hooks/useCountdown';
import { formatLongDate } from '../../lib/date';
import { Bloom, Divider, Sprig } from '../ui/Ornaments';
import Reveal from '../ui/Reveal';

export default function Countdown() {
  const countdown = useCountdown();
  if (!countdown) return null;

  const { event, upcoming, today, days, hours, minutes, seconds } = countdown;
  const parts = [['Hari', days], ['Jam', hours], ['Menit', minutes], ['Detik', seconds]];

  return (
    <section className="relative isolate overflow-clip bg-moss bg-[radial-gradient(ellipse_at_50%_20%,rgba(247,243,236,0.14),transparent_62%)] px-6 py-16 text-center text-paper shadow-[inset_0_20px_30px_-20px_rgba(0,0,0,0.75),inset_0_-20px_30px_-20px_rgba(0,0,0,0.75)]">
      {/* Ranting di latar belakang memberi kedalaman tanpa menutupi teks. */}
      <Sprig className="parallax-slow absolute -bottom-6 -left-3 -z-10 w-14 rotate-[20deg] opacity-80" />
      <Sprig className="parallax-slow absolute -bottom-6 -right-3 -z-10 w-14 -scale-x-100 -rotate-[20deg] opacity-80" />

      <Reveal className="relative">
        <Bloom variant="peony" className="mx-auto -mt-4 mb-3 w-24" />
        <p className="text-[11px] uppercase tracking-[0.3em] text-sand">
          {upcoming ? 'Menuju Hari Bahagia' : 'Hari Bahagia'}
        </p>
        <h2 className="mx-auto mt-4 max-w-xs text-4xl font-medium leading-tight">
          {upcoming && 'Menghitung Hari'}
          {today && 'Alhamdulillah, hari bahagia telah tiba'}
          {!upcoming && !today && 'Alhamdulillah, acara telah berlangsung'}
        </h2>
        <Divider className="mx-auto mt-6 w-32 text-sand" />

        {upcoming ? (
          // role="timer" tidak diumumkan otomatis, jadi pembaca layar tidak terganggu tiap detik.
          <div role="timer" className="mt-10 grid grid-cols-4 gap-2">
            {parts.map(([label, value]) => (
              <div key={label} className="rounded-t-full border border-paper/30 bg-gradient-to-b from-paper/25 to-paper/5 shadow-[inset_0_1px_0_rgba(247,243,236,0.45),0_14px_22px_-8px_rgba(0,0,0,0.6)] pb-3 pt-6">
                <p className="font-display text-4xl tabular-nums leading-none">
                  {String(value).padStart(2, '0')}
                </p>
                <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-sand">{label}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mx-auto mt-8 max-w-xs text-sm leading-relaxed text-sand">
            {today
              ? 'Kami menantikan kehadiran dan doa restu Anda.'
              : 'Terima kasih atas doa dan restu yang telah diberikan.'}
          </p>
        )}

        <p className="mt-8 font-display text-2xl italic">
          <time dateTime={event.tanggal}>{formatLongDate(event.tanggal)}</time>
        </p>
      </Reveal>
    </section>
  );
}
