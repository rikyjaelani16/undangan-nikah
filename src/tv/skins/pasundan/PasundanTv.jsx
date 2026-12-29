import '@fontsource/pinyon-script/latin-400.css';
import '../../../themes/pasundan/pasundan.css';
import './PasundanTv.css';
import { formatLongDate } from '../../../lib/date';
import { Ornament } from '../../../themes/pasundan/art/Motifs';
import { COLORS, faintCloudTile } from '../../../themes/pasundan/art/patterns';
import { isPremium, nameSize, timeFormat } from '../../shared';
import { ConnectionLine, Stage } from '../../Stage';
import { ArchScene, Band, CardFrame, CategoryBadge, FlowerSpray, JasmineCorner, Petals, SideBand } from './Decor';

// Layar TV desain "pasundan": kertas toile gading, batik mega mendung marun, melati, huruf Pinyon Script.
const PAPER_WATERMARK = faintCloudTile(COLORS.maroon, 0.05);
const PANEL_WATERMARK = faintCloudTile('#F3E6D0', 0.07);

function Welcome({ guest, couple }) {
  const premium = isPremium(guest.kategori);
  return (
    <CardFrame premium={premium}>
      <div className="tv-card-in flex max-w-[44vw] flex-col items-center text-center">
        <p className="ps-script text-[4.6vw] leading-[1.1] text-[#7A2E3A]">Selamat Datang</p>
        <Ornament className="mt-[0.4vw] w-[15vw]" bg={COLORS.paper} />
        <h1
          className="pstv-name mt-[1.4vw] break-words font-display leading-[1.06]"
          style={{ ...nameSize(guest.nama, 0.8), color: premium ? COLORS.maroon : COLORS.ink }}
        >
          {guest.nama}
        </h1>
        {guest.instansi ? (
          <p className="mt-[0.9vw] font-display text-[2.2vw] italic leading-tight text-[#A85567]">Dari {guest.instansi}</p>
        ) : (
          <span />
        )}
        {guest.kategori ? (
          <div className="mt-[2.2vw]">
            <CategoryBadge name={guest.kategori} color={guest.warna} />
          </div>
        ) : (
          <span />
        )}
        <p className="mt-[2.4vw] max-w-[40vw] font-display text-[1.7vw] italic leading-snug text-[#4A3A33]/85">
          Terima kasih telah hadir di hari bahagia{' '}
          <span className="ps-script ml-[0.2em] whitespace-nowrap not-italic text-[1.35em] leading-none text-[#7A2E3A]">{couple || 'kami'}</span>
        </p>
      </div>
    </CardFrame>
  );
}

function Idle({ content, count }) {
  const wanita = content.mempelai?.wanita?.panggilan;
  const pria = content.mempelai?.pria?.panggilan;
  return (
    <div className="flex max-w-[46vw] flex-col items-center text-center">
      <p className="pstv-eyebrow text-[1vw] tracking-[0.42em] text-[#4F6B4C]">Wilujeng Sumping</p>
      <p className="pstv-eyebrow mt-[0.8vw] text-[1.35vw] tracking-[0.34em] text-[#7A2E3A]">Selamat Datang di Pernikahan</p>
      <h1 className="ps-names ps-script mt-[1.6vw] break-words px-[2vw] text-[7.6vw] leading-[1.12] text-[#7A2E3A]">
        {wanita}
        <span className="mx-[0.9vw] text-[0.62em] text-[#A85567]">&amp;</span>
        {pria}
      </h1>
      <Ornament className="mt-[1.2vw] w-[20vw]" bg="#F3EEE2" />
      {content.tanggal && (
        <p className="mt-[1.2vw] font-display text-[2.2vw] italic text-[#4A3A33]">{formatLongDate(content.tanggal)}</p>
      )}
      <p className="pstv-eyebrow mt-[3.4vw] max-w-[44vw] text-[1.02vw] leading-relaxed tracking-[0.24em] [text-wrap:balance] text-[#4F6B4C]">
        Silakan tunjukkan QR undangan kepada penerima tamu
      </p>
      {count > 0 && (
        <p className="mt-[0.8vw] font-display text-[1.7vw] italic text-[#7A2E3A]">{count} tamu telah hadir</p>
      )}
    </div>
  );
}

function Recent({ recent, now, count, status }) {
  return (
    <aside
      className="relative flex h-full w-[21vw] shrink-0 flex-col bg-[#7A2E3A] pb-[2.4vw] pl-[3vw] pr-[2.2vw] pt-[2.4vw] text-[#F8F1E4]"
      style={{ backgroundImage: PANEL_WATERMARK, backgroundSize: '16vw auto' }}
    >
      <SideBand className="absolute inset-y-0 left-0" />
      <p className="pstv-eyebrow text-[0.85vw] tracking-[0.4em] text-[#E8D6A8]">Tamu</p>
      <p className="ps-script -mt-[0.2vw] text-[3.4vw] leading-[1.15] text-[#F8F1E4]">Baru Tiba</p>
      <div aria-hidden="true" className="mt-[0.6vw] h-px w-full bg-gradient-to-r from-[#C9A86A] via-[#C9A86A]/60 to-transparent" />
      <ul className="mt-[1.2vw] flex-1 space-y-[1vw] overflow-hidden">
        {recent.length === 0 && (
          <li className="font-display text-[1.3vw] italic text-[#F3E6D0]/75">Menanti tamu pertama…</li>
        )}
        {recent.map((row) => (
          <li key={row.id} className="tv-item-in border-b border-[#C9A86A]/30 pb-[0.9vw]">
            <p className="truncate font-display text-[1.5vw] font-medium leading-tight text-[#FBF7EE]">{row.nama}</p>
            <div className="mt-[0.35vw] flex min-w-0 items-center gap-[0.6vw] font-display text-[0.95vw] italic text-[#E9C9A0]">
              {row.kategori && <CategoryBadge name={row.kategori} color={row.warna} size="small" onDark />}
              <span className="truncate">{row.instansi}</span>
            </div>
          </li>
        ))}
      </ul>
      <div className="relative mt-[1vw] border border-[#C9A86A] bg-[#FBF7EE] p-[0.3vw] text-[#4A3A33]">
        <div className="border border-[#7A2E3A]/35 px-[1.2vw] py-[0.9vw]">
          <p className="font-display text-[2.8vw] font-medium leading-none text-[#7A2E3A]">{timeFormat.format(now)}</p>
          <ConnectionLine
            status={status}
            count={count}
            className="pstv-eyebrow mt-[0.5vw] text-[0.78vw] tracking-[0.22em] text-[#4F6B4C]"
          />
        </div>
      </div>
    </aside>
  );
}

export default function PasundanTv({ content, stage, recent, now, count, status, couple }) {
  return (
    <div
      className="pasundan pstv relative flex h-full w-full overflow-hidden"
      style={{ backgroundImage: `${PAPER_WATERMARK}, radial-gradient(ellipse at 55% 45%, #FBF7EE 0%, #F3EEE2 55%, #E9DFCB 100%)`, backgroundSize: '16vw auto, 100% 100%' }}
    >
      <Band className="absolute left-0 right-[21vw] top-0 z-10" />
      <Band flip className="absolute bottom-0 left-0 right-[21vw] z-10" />

      {/* Kolom kiri: gapura lanskap toile seperti sampul undangan. */}
      <div className="relative flex w-[22vw] shrink-0 flex-col pb-[3vw] pl-[2.4vw] pt-[3.4vw]">
        <ArchScene className="flex-1" />
      </div>

      <div className="relative flex min-w-0 flex-1 flex-col">
        <Petals />
        <JasmineCorner className="absolute -left-[0.3vw] top-[1.2vw] z-10 w-[11vw]" />
        <JasmineCorner mirror className="absolute -right-[0.3vw] top-[1.2vw] z-10 w-[11vw]" />
        <FlowerSpray className="absolute bottom-[1.2vw] left-0 z-10 w-[10vw]" />
        <FlowerSpray mirror className="absolute bottom-[1.2vw] right-0 z-10 w-[10vw]" />
        <Stage
          stage={stage}
          idle={content && <Idle content={content} count={count} />}
          welcome={stage.current && <Welcome guest={stage.current} couple={couple} />}
        />
      </div>

      <Recent recent={recent} now={now} count={count} status={status} />
    </div>
  );
}
