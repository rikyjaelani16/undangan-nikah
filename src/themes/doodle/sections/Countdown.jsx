import { Fragment } from 'react';
import Reveal from '../../../components/ui/Reveal';
import useCountdown from '../../../hooks/useCountdown';
import { Hearts, Title } from '../art';
import { Envelope } from './art-b';

export default function Countdown() {
  const countdown = useCountdown();
  if (!countdown) return null;

  const { upcoming, today, days, hours, minutes, seconds } = countdown;
  const pad = (value) => String(value).padStart(2, '0');
  const parts = [['Days', days], ['Hours', pad(hours)], ['Min', pad(minutes)], ['Sec', pad(seconds)]];

  return (
    <section className="px-4 py-12 text-center">
      <Reveal>
        <Title>Counting Down</Title>

        <div className="relative mx-auto mt-10 w-[82%] max-w-[21rem]">
          <Hearts className="absolute -left-[11%] top-0 w-[17%]" />
          <Hearts className="absolute -right-[11%] bottom-[10%] w-[17%]" />

          {/* Ukuran teks mengikuti lebar amplop (cqw), bukan lebar layar. */}
          <div className="relative rotate-[2.5deg] [container-type:inline-size] drop-shadow-[0_14px_12px_rgba(43,42,37,0.18)]">
            <Envelope tall={!upcoming} className="block h-auto w-full" />

            {upcoming ? (
              // role="timer" tidak diumumkan tiap detik oleh pembaca layar.
              <div
                role="timer"
                className="absolute inset-x-[18.5%] top-[24%] flex rotate-[1.5deg] items-start justify-between text-marun"
              >
                {parts.map(([label, value], index) => (
                  <Fragment key={label}>
                    {index > 0 && (
                      <span aria-hidden="true" className="text-[8cqw] leading-none">
                        :
                      </span>
                    )}
                    <div className="flex min-w-[10cqw] flex-col items-center">
                      <span className="text-[9.5cqw] font-bold tabular-nums leading-none">
                        {value}
                      </span>
                      <span className="mt-[3cqw] text-[3.8cqw] uppercase tracking-[0.1em] text-zaitun">
                        {label}
                      </span>
                    </div>
                  </Fragment>
                ))}
              </div>
            ) : (
              <div className="absolute inset-x-[17%] top-[12.5%] flex h-[42%] flex-col items-center justify-start text-marun">
                <p className="text-[6.2cqw] font-bold leading-[1.15]">
                  {today
                    ? 'Alhamdulillah, hari bahagia telah tiba'
                    : 'Alhamdulillah, acara telah berlangsung'}
                </p>
                <p className="mt-1.5 max-w-[80%] text-[4.4cqw] leading-[1.15] text-zaitun">
                  {today
                    ? 'Kami menantikan kehadiran dan doa restu Anda.'
                    : 'Terima kasih atas doa dan restu yang telah diberikan.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
