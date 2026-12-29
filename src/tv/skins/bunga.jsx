import { formatLongDate } from '../../lib/date';
import { isPremium, nameSize, safeColor, textOn, timeFormat } from '../shared';
import { ConnectionLine, Stage } from '../Stage';

// Layar TV desain "bunga": gading, emas, bunga 3D seperti undangan.
const GOLD = '#B08D57';
const GOLD_DARK = '#8A6A2F';
const INK = '#3B2F22';
const GOLD_TEXT = {
  backgroundImage: 'linear-gradient(100deg, #8A6A2F 0%, #C9A35B 35%, #E8CF8E 50%, #B08D57 65%, #8A6A2F 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

function Flourish({ className = '' }) {
  return (
    <svg viewBox="0 0 240 24" className={className} fill="none" stroke={GOLD} strokeWidth="1.2" aria-hidden="true">
      <path d="M2 12h84M154 12h84" strokeLinecap="round" />
      <path d="M96 12c8-9 16-9 24 0s16 9 24 0" />
      <path d="M96 12c8 9 16 9 24 0s16-9 24 0" opacity=".6" />
      <circle cx="120" cy="12" r="2.6" fill={GOLD} stroke="none" />
      <circle cx="90" cy="12" r="1.4" fill={GOLD} stroke="none" />
      <circle cx="150" cy="12" r="1.4" fill={GOLD} stroke="none" />
    </svg>
  );
}

// Bunga 3D yang sama dengan undangan (public/images/flora).
function Flora() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <img src="/images/flora/corner.webp" alt="" className="absolute -left-[2vw] -top-[2vw] w-[19vw] opacity-95" />
      <img src="/images/flora/corner.webp" alt="" className="absolute -right-[2vw] -top-[2vw] w-[19vw] -scale-x-100 opacity-95" />
      <img src="/images/flora/corner-bottom.webp" alt="" className="absolute -bottom-[2vw] -left-[2vw] w-[19vw] opacity-95" />
      <img src="/images/flora/corner-bottom.webp" alt="" className="absolute -bottom-[2vw] right-[21vw] w-[15vw] -scale-x-100 opacity-90" />
    </div>
  );
}

function Frame() {
  return (
    <div className="pointer-events-none absolute inset-[1.4vw]" aria-hidden="true">
      <div className="absolute inset-0 border" style={{ borderColor: `${GOLD}99` }} />
      <div className="absolute inset-[0.5vw] border" style={{ borderColor: `${GOLD}44` }} />
    </div>
  );
}

function CategoryBadge({ name, color, size = 'large' }) {
  const hex = safeColor(color, GOLD);
  const premium = isPremium(name);
  const large = size === 'large';
  return (
    <span className="relative inline-flex">
      {premium && large && (
        <span
          className="tv-glow absolute -inset-[1.2vw] rounded-full blur-[1.4vw]"
          style={{ background: `radial-gradient(closest-side, ${hex}AA, transparent)` }}
          aria-hidden="true"
        />
      )}
      <span
        className={`relative overflow-hidden rounded-full font-sans font-medium uppercase ${
          large ? 'px-[2.6vw] py-[0.8vw] text-[1.6vw] tracking-[0.4em]' : 'px-[0.7vw] py-[0.15vw] text-[0.75vw] tracking-[0.2em]'
        }`}
        style={{
          backgroundColor: hex,
          color: textOn(hex, INK),
          boxShadow: large
            ? premium
              ? `0 0 0 0.25vw #FFFDF8, 0 0 0 0.4vw ${hex}, 0 0.6vw 2.4vw ${hex}88`
              : `0 0.4vw 1.4vw ${hex}44`
            : undefined,
        }}
      >
        {premium && large && <span className="tv-shimmer absolute inset-0" aria-hidden="true" />}
        <span className="relative">{name}</span>
      </span>
    </span>
  );
}

function Welcome({ guest, couple }) {
  const premium = isPremium(guest.kategori);
  return (
    <div className="tv-card-in flex max-w-[60vw] flex-col items-center text-center">
      <p className="text-[1.5vw] font-medium uppercase tracking-[0.55em]" style={{ color: GOLD_DARK }}>
        Selamat Datang
      </p>
      <Flourish className="mt-[1.4vw] w-[16vw]" />
      <h1
        className="mt-[1.8vw] break-words font-display font-medium leading-[1.05]"
        style={{ ...nameSize(guest.nama), ...(premium ? GOLD_TEXT : { color: INK }) }}
      >
        {guest.nama}
      </h1>
      {guest.instansi ? (
        <p className="mt-[1.2vw] font-display text-[2.6vw] italic leading-tight" style={{ color: '#6B5A3E' }}>
          Dari {guest.instansi}
        </p>
      ) : (
        <span />
      )}
      {guest.kategori ? (
        <div className="mt-[2.6vw]">
          <CategoryBadge name={guest.kategori} color={guest.warna} />
        </div>
      ) : (
        <span />
      )}
      <p className="mt-[3vw] font-display text-[1.9vw] italic" style={{ color: '#6B665A' }}>
        Terima kasih telah hadir di hari bahagia {couple || 'kami'}
      </p>
    </div>
  );
}

function Idle({ content, count }) {
  const wanita = content.mempelai?.wanita?.panggilan;
  const pria = content.mempelai?.pria?.panggilan;
  return (
    <div className="flex flex-col items-center text-center">
      <p className="text-[1.4vw] font-medium uppercase tracking-[0.55em]" style={{ color: GOLD_DARK }}>
        Selamat Datang di Pernikahan
      </p>
      <h1 className="mt-[2vw] font-display text-[8.5vw] font-medium leading-[0.95]" style={{ color: INK }}>
        {wanita}
        <span className="mx-[1.2vw] italic" style={GOLD_TEXT}>
          &amp;
        </span>
        {pria}
      </h1>
      <Flourish className="mt-[2.2vw] w-[22vw]" />
      {content.tanggal && (
        <p className="mt-[1.6vw] font-display text-[2.3vw] italic" style={{ color: '#6B5A3E' }}>
          {formatLongDate(content.tanggal)}
        </p>
      )}
      <p className="mt-[4vw] text-[1.1vw] uppercase tracking-[0.35em]" style={{ color: '#8C8473' }}>
        Silakan tunjukkan QR undangan kepada penerima tamu
      </p>
      {count > 0 && (
        <p className="mt-[1vw] font-display text-[1.6vw] italic" style={{ color: GOLD_DARK }}>
          {count} tamu telah hadir
        </p>
      )}
    </div>
  );
}

function Recent({ recent, now, count, status }) {
  return (
    <aside
      className="relative flex h-full w-[23vw] shrink-0 flex-col border-l bg-[#FFFDF8]/60 pb-[4.2vw] pl-[2vw] pr-[3.4vw] pt-[3.2vw] backdrop-blur-sm"
      style={{ borderColor: `${GOLD}55` }}
    >
      <p className="text-[0.95vw] font-medium uppercase tracking-[0.4em]" style={{ color: GOLD_DARK }}>
        Baru Tiba
      </p>
      <ul className="mt-[1.4vw] flex-1 space-y-[1.2vw] overflow-hidden">
        {recent.length === 0 && (
          <li className="font-display text-[1.3vw] italic" style={{ color: '#8C8473' }}>
            Menanti tamu pertama…
          </li>
        )}
        {recent.map((row) => (
          <li key={row.id} className="tv-item-in border-b pb-[1vw]" style={{ borderColor: `${GOLD}33` }}>
            <p className="truncate font-display text-[1.55vw] font-medium leading-tight" style={{ color: INK }}>
              {row.nama}
            </p>
            <div className="mt-[0.3vw] flex items-center gap-[0.6vw] text-[0.85vw]" style={{ color: '#8C8473' }}>
              {row.kategori && <CategoryBadge name={row.kategori} color={row.warna} size="small" />}
              <span className="truncate">{row.instansi}</span>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-[1vw]">
        <p className="font-display text-[2.6vw] font-medium leading-none lining-nums" style={{ color: INK }}>
          {timeFormat.format(now)}
        </p>
        <ConnectionLine
          status={status}
          count={count}
          className="mt-[0.5vw] text-[0.85vw] uppercase tracking-[0.25em]"
          style={{ color: '#8C8473' }}
        />
      </div>
    </aside>
  );
}

export default function BungaTv({ content, stage, recent, now, count, status, couple }) {
  return (
    <div
      className="relative flex h-full w-full"
      style={{ background: 'radial-gradient(ellipse at 38% 45%, #FFFDF8 0%, #F8F1E3 50%, #ECE1CA 100%)' }}
    >
      <div className="texture pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <Flora />
      <Frame />
      <Stage
        stage={stage}
        idle={content && <Idle content={content} count={count} />}
        welcome={stage.current && <Welcome guest={stage.current} couple={couple} />}
      />
      <Recent recent={recent} now={now} count={count} status={status} />
    </div>
  );
}
