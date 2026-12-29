import '@fontsource/gaegu/latin-700.css';
import '@fontsource/mansalva/latin-400.css';
import '@fontsource/covered-by-your-grace/latin-400.css';
import '@fontsource/damion/latin-400.css';
import '@fontsource/kalam/latin-700.css';
import '../../../themes/kecil/kecil.css';
import './KecilTv.css';
import { formatLongDate } from '../../../lib/date';
import { Bunting, CoupleBody, Heart, HeartTrio, RingBranch, Rings, Sparkles, Toast } from '../../../themes/kecil/art';
import { Face } from '../../../themes/kecil/ui';
import { isPremium, nameSize, safeColor, timeFormat } from '../../shared';
import { ConnectionLine, Stage } from '../../Stage';
import { CategoryStamp, QrDoodle, WavyThread } from './parts';

// Layar TV desain "Masa Kecil": kertas krem, pengantin coretan berwajah foto masa kecil,
// bendera segitiga, hati arsir, dan benang merah kelingking seperti di undangan.
const RED = 'text-[var(--kc-red)]';
const WINE = 'text-[var(--kc-wine)]';
const GREEN = 'text-[var(--kc-green)]';
const FOREST = 'text-[var(--kc-forest)]';

const faces = (content) => ({
  pria: content?.foto_kecil_pria || content?.mempelai?.pria?.foto,
  wanita: content?.foto_kecil_wanita || content?.mempelai?.wanita?.foto,
});

/** Hiasan di tepi kertas, menjauhi isi di tengah. */
function Backdrop({ quiet }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="kctv-grain absolute inset-0" />
      {/* Bendera meredup saat kartu tamu tampil, supaya kartu tetap menonjol. */}
      <div className="tv-layer absolute inset-0" style={{ opacity: quiet ? 0.35 : 1 }}>
        <div className="kctv-swing absolute -top-[0.6vw] left-[1.6vw] w-[17vw]">
          <Bunting className={`w-full ${RED}`} />
        </div>
        <div className="kctv-swing kctv-delay absolute -top-[0.4vw] left-[55vw] w-[15vw]">
          <Bunting className={`w-full -scale-x-100 ${GREEN}`} />
        </div>
      </div>
      <Heart outline className={`absolute left-[21vw] top-[2.4vw] w-[2vw] rotate-12 ${RED} opacity-70`} />
      <Heart className={`absolute left-[50vw] top-[3vw] w-[1.5vw] -rotate-12 ${RED} opacity-80`} />
      <div className="kctv-twinkle absolute left-[2.6vw] top-[24vw] w-[2.4vw]">
        <Sparkles className={`w-full ${RED}`} />
      </div>
      <Heart outline className={`absolute left-[3.4vw] top-[33vw] w-[1.8vw] -rotate-12 ${GREEN} opacity-70`} />
      <div className="kctv-float absolute bottom-[1.6vw] right-[28vw] w-[5.4vw]">
        <Toast className={`w-full ${RED}`} />
      </div>
      <Rings className={`absolute bottom-[2vw] left-[24vw] w-[5vw] -rotate-6 ${GREEN} opacity-70`} />
      <div className="kctv-twinkle kctv-delay absolute bottom-[8vw] right-[34vw] w-[2vw]">
        <Sparkles className={`w-full -scale-x-100 ${GREEN}`} />
      </div>
    </div>
  );
}

/** Pengantin coretan dengan wajah foto masa kecil, sama seperti halaman pembuka undangan. */
function CoupleFigure({ content }) {
  const { pria, wanita } = faces(content);
  const names = content.mempelai ?? {};
  return (
    <div className="relative aspect-[420/500] w-full">
      <CoupleBody className={`absolute inset-0 h-full w-full ${RED}`} />
      <HeartTrio className={`absolute left-[1%] top-[4%] w-[14%] ${RED}`} />
      <HeartTrio className={`absolute right-[1%] top-[4%] w-[14%] -scale-x-100 ${RED}`} />
      <div className="kctv-sway absolute left-[19.5%] top-[1%] h-[28.5%] w-[27%]">
        <Face src={pria} alt={`Wajah ${names.pria?.panggilan ?? 'mempelai pria'}`} />
      </div>
      <div className="kctv-sway absolute left-[53%] top-[11%] h-[27%] w-[26%] [animation-delay:-1.2s]">
        <Face girl src={wanita} alt={`Wajah ${names.wanita?.panggilan ?? 'mempelai wanita'}`} />
      </div>
    </div>
  );
}

function Idle({ content, count }) {
  const wanita = content.mempelai?.wanita?.panggilan?.trim();
  const pria = content.mempelai?.pria?.panggilan?.trim();
  return (
    <div className="flex w-full items-center justify-center gap-[3.6vw]">
      <div className="w-[26vw] shrink-0">
        <CoupleFigure content={content} />
      </div>

      <div className="flex min-w-0 max-w-[38vw] flex-col items-center text-center">
        <RingBranch className={`w-[28vw] ${RED}`} />
        <p className={`kc-script mt-[1.2vw] text-[2.6vw] leading-tight ${RED}`}>Selamat Datang di Pernikahan</p>
        <h1 className={`kc-brush mt-[0.6vw] max-w-full break-words text-[6vw] leading-[1.08] ${WINE}`}>
          {wanita}
          <span className={`mx-[0.8vw] ${GREEN}`}>&amp;</span>
          {pria}
        </h1>
        {content.tanggal && (
          <div className="mt-[1.6vw] rotate-[-1.5deg]">
            <span className="kctv-perf inline-flex bg-[var(--kc-green)] p-[0.8vw]" style={{ '--kctv-hole': 'var(--kc-paper)' }}>
              <time dateTime={content.tanggal} className={`kc-pen bg-[var(--kc-stamp)] px-[2vw] pb-[0.5vw] pt-[0.4vw] text-[2vw] ${FOREST}`}>
                {formatLongDate(content.tanggal)}
              </time>
            </span>
          </div>
        )}
        <p className={`mt-[2.2vw] flex rotate-1 items-center gap-[1vw] rounded-[1.2vw] border-[0.16vw] border-dashed border-[var(--kc-red)] bg-[#fbf7ec]/80 px-[1.6vw] py-[0.8vw] text-left text-[1.55vw] leading-snug ${GREEN}`}>
          <QrDoodle className={`w-[2.8vw] shrink-0 ${RED}`} />
          <span>
            Silakan tunjukkan QR undangan
            <br />
            kepada penerima tamu
          </span>
        </p>
        {count > 0 && (
          <p className={`mt-[1.4vw] flex items-center gap-[0.7vw] text-[1.9vw] leading-none ${RED}`}>
            <Heart className="kctv-beat w-[1.6vw]" />
            {count} tamu telah hadir
          </p>
        )}
      </div>
    </div>
  );
}

function Welcome({ guest, couple, content }) {
  const premium = isPremium(guest.kategori);
  const hex = safeColor(guest.warna, '#9b2027');
  const { pria, wanita } = faces(content);
  return (
    <div className="relative w-[56vw] max-w-full">
      {/* Wajah kecil kedua mempelai mengintip dari sudut kartu. */}
      <div className="absolute -left-[2.4vw] -top-[3.6vw] z-10 flex items-end" aria-hidden="true">
        <div className="kctv-sway h-[6.4vw] w-[5.3vw] -rotate-6">
          <Face src={pria} alt="" />
        </div>
        <div className="kctv-sway -ml-[0.8vw] h-[6vw] w-[5vw] rotate-6 [animation-delay:-1.2s]">
          <Face girl src={wanita} alt="" />
        </div>
      </div>
      <Heart className={`absolute -right-[1.8vw] -top-[1.8vw] z-10 w-[4vw] rotate-12 ${RED}`} />
      <Heart outline className={`absolute -bottom-[1.4vw] -left-[1.6vw] z-10 w-[3.2vw] -rotate-12 ${RED}`} />
      <HeartTrio className={`absolute -bottom-[2.6vw] -right-[2vw] z-10 w-[4vw] ${RED}`} />

      <div className="kctv-card relative -rotate-[0.8deg] px-[3.4vw] pb-[2.6vw] pt-[2.4vw]">
        <span
          className="pointer-events-none absolute inset-[0.9vw] rounded-[1vw] border-dashed"
          style={{ borderWidth: premium ? '0.22vw' : '0.16vw', borderColor: premium ? hex : '#9b2027aa' }}
          aria-hidden="true"
        />
        <div className="tv-card-in relative flex flex-col items-center text-center">
          <p className={`kc-script flex items-center gap-[1.2vw] text-[3.6vw] leading-tight ${RED}`}>
            <Heart className="w-[1.8vw] -rotate-12" />
            Selamat Datang
            <Heart className="w-[1.8vw] rotate-12" />
          </p>
          <RingBranch className={`mt-[0.6vw] w-[22vw] ${RED}`} />
          <h1
            className={`kc-brush mt-[0.8vw] max-w-full break-words leading-[1.08] ${premium ? WINE : FOREST}`}
            style={nameSize(guest.nama, 0.92)}
          >
            {guest.nama}
          </h1>
          {guest.instansi ? (
            <p className={`mt-[0.6vw] max-w-full break-words text-[2.4vw] leading-tight ${GREEN}`}>
              Dari <span className={`kc-pen ${RED}`}>{guest.instansi}</span>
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
          <p className={`mt-[2.4vw] max-w-[46vw] text-[1.9vw] leading-snug ${GREEN} [text-wrap:balance]`}>
            Terima kasih telah hadir di hari bahagia <span className={`kc-pen ${RED}`}>{couple || 'kami'}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function Recent({ recent, now, count, status }) {
  return (
    <aside className="kctv-note relative flex h-full w-[25vw] shrink-0 flex-col pb-[3.4vw] pl-[2.6vw] pr-[2.4vw] pt-[2.4vw]">
      <WavyThread className="absolute -left-[0.7vw] top-0 h-full w-[1.4vw] text-[var(--kc-red)]" />
      <Heart className="absolute -left-[1.1vw] top-[44%] w-[2.2vw] text-[var(--kc-red)]" />

      <div className="flex items-end gap-[1vw]">
        <h2 className={`kc-pen text-[2.9vw] leading-none ${RED}`}>Baru Tiba</h2>
        <HeartTrio className={`mb-[0.2vw] w-[2.2vw] ${RED}`} />
      </div>

      <ul className="kctv-fade mt-[1.4vw] flex-1 space-y-[0.9vw] overflow-hidden">
        {recent.length === 0 && <li className={`text-[1.6vw] ${GREEN}`}>Menanti tamu pertama…</li>}
        {recent.map((row) => (
          <li key={row.id} className="tv-item-in flex gap-[0.8vw] border-b-[0.12vw] border-dashed border-[var(--kc-red)]/30 pb-[0.8vw]">
            <Heart className={`mt-[0.45vw] w-[1.2vw] shrink-0 self-start ${RED}`} />
            <div className="min-w-0 flex-1">
              <p className={`line-clamp-2 break-words text-[1.75vw] leading-[1.1] ${FOREST}`}>{row.nama}</p>
              {(row.kategori || row.instansi) && (
                <div className={`mt-[0.35vw] flex items-center gap-[0.7vw] text-[1.15vw] leading-tight ${GREEN}`}>
                  {row.kategori && <CategoryStamp name={row.kategori} color={row.warna} size="small" />}
                  {row.instansi && <span className="truncate">{row.instansi}</span>}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-[1vw]">
        <p className={`kc-marker text-[3.8vw] leading-none tabular-nums ${RED}`}>{timeFormat.format(now)}</p>
        <ConnectionLine status={status} count={count} className="mt-[0.6vw] text-[1.3vw]" style={{ color: '#4d6038' }} />
      </div>
    </aside>
  );
}

export default function KecilTv({ content, stage, recent, now, count, status, couple }) {
  return (
    <div className="kecil kctv relative flex h-full w-full overflow-hidden">
      <Backdrop quiet={!stage.idleVisible} />
      <Stage
        stage={stage}
        idle={content && <Idle content={content} count={count} />}
        welcome={stage.current && <Welcome guest={stage.current} couple={couple} content={content} />}
      />
      <Recent recent={recent} now={now} count={count} status={status} />
    </div>
  );
}
