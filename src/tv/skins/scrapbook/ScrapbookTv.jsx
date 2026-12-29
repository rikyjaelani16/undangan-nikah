import '@fontsource/caveat-brush/latin-400.css';
import '@fontsource/caveat/latin-400.css';
import '@fontsource/caveat/latin-700.css';
import '../../../themes/scrapbook/scrapbook.css';
import './ScrapbookTv.css';
import { formatLongDate } from '../../../lib/date';
import { Daisy, DriedSprig, Heart, LeafShadow, Sunflower } from '../../../themes/scrapbook/art';
import { Tape } from '../../../themes/scrapbook/ui';
import { stringPhotos } from '../../../themes/scrapbook/util';
import { isPremium, nameSize, safeColor, timeFormat } from '../../shared';
import { ConnectionLine, Stage } from '../../Stage';
import { BrushBanner, CategoryTag, DottedHeart, HangingString, Squiggle } from './parts';

// Layar TV desain "scrapbook": kertas krem, bayangan daun, polaroid di tali goni, bunga kering.
const INK = '#2B2522';
const BODY = '#6B5E57';
const ACCENT = '#8A5F42';

/** Latar: kertas bertekstur, bayangan daun tropis, buket kering di sudut. */
function Backdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <LeafShadow className="sb-leaves absolute -left-[6vw] -top-[10vh] h-[125vh] w-[62vw] text-[#3B3A2C]" />
      {/* Dicerminkan lewat pembungkus, karena animasi daun memakai transform sendiri. */}
      <div className="absolute -right-[8vw] -top-[14vh] h-[130vh] w-[58vw] -scale-x-100">
        <LeafShadow className="sb-leaves h-full w-full text-[#3B3A2C] [animation-delay:-6s]" />
      </div>
      <DriedSprig className="sb-sway absolute -bottom-[1.4vw] left-[0.4vw] w-[5vw] rotate-[12deg]" />
      <Sunflower className="sb-sway absolute -bottom-[3.4vw] -left-[1.4vw] w-[7.4vw] rotate-[14deg] [animation-delay:-2s]" />
      <Daisy className="sb-sway absolute -bottom-[2.6vw] left-[4.6vw] w-[3.8vw] rotate-[22deg] [animation-delay:-3.5s]" />
    </div>
  );
}

function Idle({ content, count }) {
  const wanita = content.mempelai?.wanita?.panggilan;
  const pria = content.mempelai?.pria?.panggilan;
  return (
    <div className="flex flex-col items-center text-center">
      <HangingString photos={stringPhotos(content)} />
      <p className="sb-hand mt-[0.6vw] text-[2.5vw] leading-none" style={{ color: ACCENT }}>
        Selamat Datang di Pernikahan
      </p>
      <h1 className="sb-brush mt-[0.8vw] max-w-[66vw] break-words text-[7.4vw] leading-[1.02]" style={{ color: INK }}>
        {wanita}
        <span className="ml-[0.9vw] mr-[1.6vw] text-[#946A4B]">&amp;</span>
        {pria}
      </h1>
      {content.tanggal && <BrushBanner className="mt-[1vw]">{formatLongDate(content.tanggal)}</BrushBanner>}
      <DottedHeart tone="brown" className="mt-[1.8vw]" />
      <p className="mt-[1.6vw] text-[1.1vw] uppercase tracking-[0.32em]" style={{ color: BODY }}>
        Silakan tunjukkan QR undangan kepada penerima tamu
      </p>
      {count > 0 && (
        <p className="sb-hand mt-[0.5vw] text-[2vw] font-bold leading-tight" style={{ color: ACCENT }}>
          {count} tamu telah hadir
        </p>
      )}
    </div>
  );
}

function Welcome({ guest, couple }) {
  const premium = isPremium(guest.kategori);
  const hex = safeColor(guest.warna, '#B98B6A');
  return (
    <div className="relative w-[58vw] max-w-full">
      <div className="sb-crumpled relative -rotate-[0.6deg] rounded-[2.2vw] px-[4.5vw] pb-[3.6vw] pt-[3.4vw]">
        {/* Jahitan putus-putus di tepi kartu; warna kategori untuk tamu istimewa. */}
        <span
          className="pointer-events-none absolute inset-[1.1vw] rounded-[1.5vw] border-dashed"
          style={{ borderWidth: premium ? '0.2vw' : '0.14vw', borderColor: premium ? `${hex}CC` : '#B98B6A88' }}
          aria-hidden="true"
        />
        <Tape className="sbtv-tape -top-[0.9vw] left-[5vw] -rotate-6" />
        <Tape tone="stripe" className="sbtv-tape -top-[0.9vw] right-[5vw] rotate-6" />

        <div className="tv-card-in relative flex flex-col items-center text-center">
          <BrushBanner size={2.2}>Selamat Datang</BrushBanner>
          <DottedHeart tone="brown" className="mt-[1.4vw]" />
          <div className="mt-[1.2vw] flex max-w-full flex-col items-center">
            <h1 className="sb-brush max-w-full break-words leading-[1.08]" style={{ ...nameSize(guest.nama), color: INK }}>
              {guest.nama}
            </h1>
            {premium && <Squiggle color={hex} className="mt-[0.2vw] h-[1.2vw] w-[22vw]" />}
          </div>
          {guest.instansi ? (
            <p className="sb-hand mt-[0.6vw] max-w-full break-words text-[2.7vw] leading-tight" style={{ color: BODY }}>
              Dari {guest.instansi}
            </p>
          ) : (
            <span />
          )}
          {guest.kategori ? (
            <div className="mt-[2.2vw]">
              <CategoryTag name={guest.kategori} color={guest.warna} />
            </div>
          ) : (
            <span />
          )}
          <p className="sb-hand mt-[2.4vw] text-[2.1vw] leading-snug" style={{ color: ACCENT }}>
            Terima kasih telah hadir di hari bahagia {couple || 'kami'}
          </p>
        </div>
      </div>

      {/* Bunga kering menyembul dari sudut kartu. */}
      <DriedSprig className="sb-sway pointer-events-none absolute -right-[2.6vw] -top-[4.4vw] w-[6vw] rotate-[14deg]" />
      <Sunflower stem={false} className="sb-float pointer-events-none absolute -bottom-[2.6vw] -right-[2.8vw] w-[8vw]" />
      <Daisy stem={false} className="pointer-events-none absolute -bottom-[0.6vw] right-[3.8vw] w-[3.4vw]" />
      {premium && (
        <Sunflower stem={false} className="sb-float pointer-events-none absolute -left-[2.6vw] -top-[2.2vw] w-[6vw] [animation-delay:-2s]" />
      )}
    </div>
  );
}

function Recent({ recent, now, count, status }) {
  return (
    <aside className="relative z-10 my-[2.6vw] mr-[2.6vw] flex w-[23vw] shrink-0">
      <div className="sbtv-note relative flex w-full rotate-[0.7deg] flex-col rounded-[0.5vw] pb-[2vw] pl-[3.6vw] pr-[1.8vw] pt-[2.6vw]">
        {[18, 50, 82].map((top) => (
          <span key={top} className="sbtv-hole" style={{ top: `${top}%` }} aria-hidden="true" />
        ))}
        <Tape className="sbtv-tape -top-[0.9vw] left-1/2 -translate-x-1/2 -rotate-3" />

        <div className="flex items-center gap-[0.8vw]">
          <p className="sb-brush text-[2.7vw] leading-none" style={{ color: INK }}>
            Baru Tiba
          </p>
          <Sunflower stem={false} className="w-[2.6vw]" />
        </div>
        <Squiggle color="#B98B6A" className="mt-[0.3vw] h-[0.7vw] w-[11vw]" />

        <ul className="mt-[1.2vw] flex-1 overflow-hidden">
          {recent.length === 0 && (
            <li className="sb-hand text-[1.7vw]" style={{ color: BODY }}>
              Menanti tamu pertama…
            </li>
          )}
          {recent.map((row) => (
            <li key={row.id} className="tv-item-in border-b-[0.14vw] border-dotted border-[#B98B6A]/60 py-[0.8vw]">
              <p className="sb-hand truncate text-[1.85vw] font-bold leading-tight" style={{ color: INK }}>
                {row.nama}
              </p>
              {(row.kategori || row.instansi) && (
                <div className="mt-[0.2vw] flex min-w-0 items-center gap-[0.6vw] text-[0.85vw]" style={{ color: BODY }}>
                  {row.kategori && <CategoryTag name={row.kategori} color={row.warna} size="small" />}
                  {row.instansi && <span className="truncate">{row.instansi}</span>}
                </div>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-[1vw] flex items-end justify-between gap-[1vw]">
          <div>
            <p className="sb-brush text-[3.4vw] leading-none lining-nums" style={{ color: INK }}>
              {timeFormat.format(now)}
            </p>
            <ConnectionLine
              status={status}
              count={count}
              className="mt-[0.5vw] text-[0.85vw] uppercase tracking-[0.22em]"
              style={{ color: BODY }}
            />
          </div>
          <Heart className="mb-[0.4vw] h-[1.4vw] w-[1.4vw] text-[#C0605A]" />
        </div>
      </div>
    </aside>
  );
}

export default function ScrapbookTv({ content, stage, recent, now, count, status, couple }) {
  return (
    <div className="scrapbook sbtv sb-paper relative flex h-full w-full overflow-hidden">
      <Backdrop />
      <Stage
        stage={stage}
        idle={content && <Idle content={content} count={count} />}
        welcome={stage.current && <Welcome guest={stage.current} couple={couple} />}
      />
      <Recent recent={recent} now={now} count={count} status={status} />
    </div>
  );
}
