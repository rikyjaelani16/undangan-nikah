import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import useCountdown from '../../../hooks/useCountdown';
import { buildIcs, downloadIcs } from '../../../lib/calendar';
import { formatLongDate } from '../../../lib/date';
import { Heading, Icon, TumpalBand } from '../art/Motifs';
import { faintCloudTile } from '../art/patterns';

const PATTERN = faintCloudTile('#F3EEE2', 0.1);

export default function Countdown() {
  const { tanggal, lokasi, zona_waktu: timezone, mempelai } = useContent();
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
  const couple = [mempelai?.wanita?.panggilan, mempelai?.pria?.panggilan].filter(Boolean).join(' & ');
  const ics = buildIcs({ event, offset: timezone?.offset, location: lokasi, couple });

  return (
    <section className="relative bg-[#7A2E3A] px-6 pb-16 pt-20 text-center text-[#F8F1E4]" style={{ backgroundImage: PATTERN }}>
      <TumpalBand className="absolute inset-x-0 top-0" />
      <Reveal>
        <Heading eyebrow="Menuju Hari Bahagia" light>
          Hitung Mundur
        </Heading>

        {upcoming ? (
          <div role="timer" className="mt-9 flex justify-center gap-2.5">
            {parts.map(([label, value]) => (
              <div
                key={label}
                className="flex w-[4.6rem] flex-col items-center rounded-t-full border border-[#E9C9A0]/60 bg-[#F8F1E4]/[0.06] pb-3 pt-6 shadow-[inset_0_0_0_3px_rgba(122,46,58,1),inset_0_0_0_4px_rgba(233,201,160,0.3)]"
              >
                <span className="font-display text-[2.1rem] font-medium tabular-nums leading-none">{value}</span>
                <span className="mt-2 font-sans text-[0.6rem] uppercase tracking-[0.22em] text-[#E9D7B8]">{label}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mx-auto mt-8 max-w-[20rem]">
            <p className="text-[1.5rem] leading-snug">
              {today ? 'Alhamdulillah, hari bahagia telah tiba' : 'Alhamdulillah, acara telah berlangsung'}
            </p>
            <p className="mt-2 text-[1.05rem] text-[#F8F1E4]/85">
              {today
                ? 'Kami menantikan kehadiran dan doa restu Anda.'
                : 'Hatur nuhun atas doa dan restu yang telah diberikan.'}
            </p>
          </div>
        )}

        {(event?.tanggal || tanggal) && (
          <p className="mt-8 font-sans text-[0.78rem] uppercase tracking-[0.24em] text-[#F3E6D0]">
            {formatLongDate(event?.tanggal || tanggal)}
          </p>
        )}
        {ics && upcoming && (
          <button
            type="button"
            className="ps-btn-outline mt-5"
            onClick={() => downloadIcs(ics, 'undangan-pernikahan.ics')}
          >
            <Icon name="calendar" />
            Simpan ke Kalender
          </button>
        )}
      </Reveal>
      <TumpalBand className="absolute inset-x-0 bottom-0" flip />
    </section>
  );
}
