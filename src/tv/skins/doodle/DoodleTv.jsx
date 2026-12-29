import '@fontsource/gaegu/latin-400.css';
import '@fontsource/gaegu/latin-700.css';
import '../../../themes/doodle/doodle.css';
import './DoodleTv.css';
import { formatLongDate } from '../../../lib/date';
import { Daisy, HeartLine, Hearts, Sparkles, Squiggle } from '../../../themes/doodle/art';
import { Banner, Bow, HeartPhoto } from '../../../themes/doodle/sections/art-a';
import { Bouquet, Clock, SmallHeart } from '../../../themes/doodle/sections/art-c';
import { isPremium, nameSize, timeFormat } from '../../shared';
import { ConnectionLine, Stage } from '../../Stage';
import CategoryStamp from './CategoryStamp';
import { QrDoodle, WavyRule } from './doodles';

// Layar TV desain "doodle": kertas krem, coretan tangan marun & zaitun, seperti sampul undangan.

/** Coretan yang tersebar di tepi kertas, menjauhi isi di tengah. */
function Scatter() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="ddtv-wobble absolute left-[2.4vw] top-[2.6vw] w-[6.5vw]">
        <Hearts className="w-full" />
      </div>
      <div className="ddtv-twinkle absolute left-[11vw] top-[3.4vw] w-[2.6vw]">
        <Sparkles className="w-full" />
      </div>
      <Daisy className="absolute left-[3.4vw] top-[24vw] w-[2.4vw] rotate-12 opacity-80" />
      <HeartLine className="absolute left-[33vw] top-[2.4vw] w-[2.2vw] -rotate-12 text-zaitun opacity-80" />
      <div className="ddtv-float absolute bottom-[2vw] left-[2.6vw] w-[7.5vw] text-zaitun">
        <Bouquet className="w-full" />
      </div>
      <Squiggle className="absolute bottom-[1.6vw] left-[22vw] w-[24vw] opacity-60" />
      <div className="ddtv-twinkle ddtv-delay absolute bottom-[5vw] right-[27.2vw] w-[2.2vw]">
        <Sparkles className="w-full -scale-x-100" />
      </div>
      <HeartLine className="absolute bottom-[2vw] right-[29vw] w-[1.8vw] rotate-12 text-marun opacity-70" />
    </div>
  );
}

function Welcome({ guest, couple }) {
  const premium = isPremium(guest.kategori);
  return (
    <div className="relative">
      <div className="ddtv-wobble absolute -right-[2.6vw] -top-[2.4vw] z-10 w-[5.6vw]" aria-hidden="true">
        <Hearts className="w-full -scale-x-100" />
      </div>
      <Daisy className="absolute -bottom-[1.6vw] -right-[1.4vw] z-10 w-[3.6vw] rotate-12" />
      <Daisy className="absolute -bottom-[2.8vw] right-[2.4vw] z-10 w-[2.4vw] -rotate-12 text-zaitun" />

      <div className="ddtv-ticket w-[56vw] max-w-full">
        <div className="ddtv-ticket-inner tv-card-in flex flex-col items-center px-[3vw] pb-[2.6vw] pt-[2.2vw] text-center">
          <p className="flex items-center gap-[1vw] text-[2vw] font-bold uppercase tracking-[0.2em] text-marun">
            <HeartLine className="w-[1.8vw] -rotate-12" />
            <span className="pl-[0.2em]">Selamat Datang</span>
            <HeartLine className="w-[1.8vw] rotate-12" />
          </p>
          <Squiggle className="mt-[0.6vw] w-[18vw]" />
          <h1
            className={`relative mt-[1.4vw] break-words font-bold leading-[1.02] tracking-[-0.02em] ${premium ? 'text-marun' : 'text-zaitun'}`}
            style={nameSize(guest.nama, 1.02)}
          >
            {guest.nama}
          </h1>
          {guest.instansi ? (
            <p className="mt-[0.8vw] text-[2.4vw] leading-tight text-[#4A4A3A]">
              Dari <span className="font-bold text-zaitun">{guest.instansi}</span>
            </p>
          ) : (
            <span />
          )}
          {guest.kategori ? (
            <div className="mt-[2.2vw]">
              <CategoryStamp name={guest.kategori} color={guest.warna} />
            </div>
          ) : (
            <span />
          )}
          <p className="mt-[2.4vw] max-w-[44vw] text-[1.8vw] leading-snug text-zaitun [text-wrap:balance]">
            <SmallHeart className="mr-[0.7vw] inline-block w-[1.3vw] align-[-0.1em] text-marun" />
            Terima kasih telah hadir di hari bahagia {couple || 'kami'}
            <SmallHeart className="ml-[0.7vw] inline-block w-[1.3vw] align-[-0.1em] text-marun" />
          </p>
        </div>
      </div>
    </div>
  );
}

function Idle({ content, count }) {
  const wanita = content.mempelai?.wanita?.panggilan?.trim();
  const pria = content.mempelai?.pria?.panggilan?.trim();
  const photo = content.foto_doodle_sampul || content.foto_doodle_utama || content.foto_sampul;
  return (
    <div className="flex w-full items-center justify-center gap-[4vw]">
      <div className="relative w-[23vw] shrink-0">
        {photo ? (
          <HeartPhoto src={photo} alt={[wanita, pria].filter(Boolean).join(' dan ')} />
        ) : (
          <Bouquet className="mx-auto w-[70%] text-zaitun" />
        )}
        <div className="ddtv-twinkle absolute -left-[1.6vw] bottom-[14%] w-[3vw]">
          <Sparkles className="w-full" />
        </div>
        <Daisy className="absolute -bottom-[1vw] left-[6%] w-[2.4vw]" />
        <div className="ddtv-twinkle ddtv-delay absolute -right-[1.6vw] bottom-[28%] w-[3vw]">
          <Sparkles className="w-full -scale-x-100" />
        </div>
        <Daisy className="absolute bottom-[2%] right-[4%] w-[2.6vw] rotate-12" />
      </div>

      <div className="flex min-w-0 max-w-[38vw] flex-col items-center text-center">
        <Bow className="w-[15vw]" />
        <p className="mt-[1.4vw] pl-[0.2em] text-[1.6vw] font-bold uppercase tracking-[0.2em] text-marun">
          Selamat Datang di Pernikahan
        </p>
        <h1 className="mt-[1vw] break-words text-[6.4vw] font-bold leading-[1] tracking-[-0.02em] text-zaitun">
          {wanita}
          <span className="mx-[0.8vw] text-marun">&amp;</span>
          {pria}
        </h1>
        {content.tanggal && (
          <Banner className="mt-[1.6vw] w-[34vw]">
            <time dateTime={content.tanggal} className="pl-[0.1em] text-[2vw] tracking-[0.08em]">
              {formatLongDate(content.tanggal)}
            </time>
          </Banner>
        )}
        <p className="mt-[2.6vw] flex items-center gap-[1vw] rounded-[1.4vw] border-[0.16vw] border-dashed border-marun/50 bg-[#FFFDF6]/70 px-[1.6vw] py-[0.8vw] text-left text-[1.5vw] leading-snug text-zaitun">
          <QrDoodle className="w-[2.6vw] shrink-0 text-marun" />
          <span>
            Silakan tunjukkan QR undangan
            <br />
            kepada penerima tamu
          </span>
        </p>
        {count > 0 && (
          <p className="mt-[1.4vw] flex items-center gap-[0.6vw] text-[1.8vw] font-bold text-marun">
            <SmallHeart className="w-[1.4vw]" />
            {count} tamu telah hadir
          </p>
        )}
      </div>
    </div>
  );
}

function Recent({ recent, now, count, status }) {
  return (
    <aside className="relative flex h-full w-[25vw] shrink-0 flex-col bg-[#FFFDF6]/55 pb-[3.4vw] pl-[2.4vw] pr-[2.6vw] pt-[2.6vw]">
      <WavyRule className="absolute -left-[0.6vw] top-0 h-full w-[1.2vw] text-marun/60" />

      <div className="flex items-end gap-[0.8vw]">
        <h2 className="text-[2.8vw] font-bold leading-none text-marun">Baru Tiba</h2>
        <div className="ddtv-wobble mb-[0.3vw] w-[3vw]">
          <Hearts className="w-full" />
        </div>
      </div>
      <Squiggle className="mt-[0.3vw] w-[15vw]" />

      <ul className="ddtv-scroll-fade mt-[1.2vw] flex-1 space-y-[0.9vw] overflow-hidden">
        {recent.length === 0 && (
          <li className="text-[1.6vw] tracking-[0.03em] text-[#7A7766]">Menanti tamu pertama…</li>
        )}
        {recent.map((row) => (
          <li key={row.id} className="tv-item-in flex gap-[0.8vw] border-b-[0.12vw] border-dashed border-marun/25 pb-[0.8vw]">
            <HeartLine className="mt-[0.45vw] w-[1.3vw] shrink-0 self-start text-marun" />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 break-words text-[1.75vw] font-bold leading-[1.1] tracking-[-0.01em] text-[#2B2A25]">{row.nama}</p>
              {(row.kategori || row.instansi) && (
                <div className="mt-[0.35vw] flex items-center gap-[0.7vw] text-[1.15vw] leading-tight text-zaitun">
                  {row.kategori && <CategoryStamp name={row.kategori} color={row.warna} size="small" />}
                  <span className="truncate">{row.instansi}</span>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-[1vw]">
        <p className="flex items-center gap-[0.8vw] text-[3.4vw] font-bold leading-none tabular-nums text-marun">
          <Clock className="w-[2.4vw] text-zaitun" />
          {timeFormat.format(now)}
        </p>
        <ConnectionLine
          status={status}
          count={count}
          className="mt-[0.6vw] text-[1.3vw] font-bold"
          style={{ color: '#5E6624' }}
        />
      </div>
    </aside>
  );
}

export default function DoodleTv({ content, stage, recent, now, count, status, couple }) {
  return (
    <div className="doodle ddtv relative flex h-full w-full">
      <div className="ddtv-paper pointer-events-none absolute inset-0" aria-hidden="true" />
      <Scatter />
      <Stage
        stage={stage}
        idle={content && <Idle content={content} count={count} />}
        welcome={stage.current && <Welcome guest={stage.current} couple={couple} />}
      />
      <Recent recent={recent} now={now} count={count} status={status} />
    </div>
  );
}
