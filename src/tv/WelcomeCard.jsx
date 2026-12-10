import { displayName, originLine } from '../lib/guest';
// Kartu sambutan di layar TV, gaya berbeda per kategori tamu.
export const STYLES = {
  gold: 'Emas mewah (VIP)',
  warm: 'Merah hangat (Keluarga)',
  classic: 'Klasik gelap',
  minimal: 'Minimalis',
};

const DEFAULT_CAT = { name: 'Tamu', color: '#E50914', badge: 'TAMU UNDANGAN', style: 'classic', welcome_title: 'Selamat Datang', welcome_message: '' };

export default function WelcomeCard({ guest, pax, category, preview = false }) {
  const c = { ...DEFAULT_CAT, ...(category || {}) };
  const style = c.style || 'classic';
  const name = displayName(guest);
  const origin = originLine(guest);
  const nameSize = preview ? 'text-3xl' : name.length > 28 ? 'text-[5.5vw]' : name.length > 18 ? 'text-[7vw]' : 'text-[8.5vw]';

  const bg = {
    gold: 'radial-gradient(ellipse at center, rgba(212,175,55,.28) 0%, rgba(20,14,2,.96) 55%, #000 100%)',
    warm: `radial-gradient(ellipse at center, ${c.color}55 0%, #1a0204ee 60%, #000 100%)`,
    classic: `radial-gradient(ellipse at center, ${c.color}33 0%, #0b0b0bf0 60%, #000 100%)`,
    minimal: '#050505f2',
  }[style];

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden text-center ${preview ? 'rounded-lg p-6' : 'p-[4vw]'}`}
      style={{ background: bg }}
    >
      {style === 'gold' && !preview && (
        <div className="pointer-events-none absolute inset-0">
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className="absolute h-1.5 w-1.5 animate-floaty rounded-full bg-yellow-200/70 blur-[1px]"
              style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${(i % 6) * 0.7}s` }}
            />
          ))}
        </div>
      )}
      <div className={`${preview ? '' : 'animate-zoomIn'} relative z-10 max-w-[90%]`}>
        <p
          className={`font-semibold uppercase ${preview ? 'text-xs tracking-[0.3em]' : 'text-[1.6vw] tracking-[0.5em]'} ${style === 'gold' ? 'text-yellow-200/90' : 'text-white/70'}`}
        >
          {c.welcome_title || 'Selamat Datang'}
        </p>
        <h1
          className={`mt-[1.5vw] font-serif font-bold leading-[1.05] ${nameSize} ${style === 'gold' ? 'gold-text' : 'text-white'}`}
          style={style === 'warm' || style === 'classic' ? { textShadow: `0 0 40px ${c.color}88` } : undefined}
        >
          {name}
        </h1>
        {origin && (
          <p className={`mt-[1vw] font-semibold ${preview ? 'mt-2 text-sm' : 'text-[2.6vw]'} ${style === 'gold' ? 'text-yellow-100' : 'text-white/90'}`}>
            Dari {origin}
          </p>
        )}
        <div className={`mt-[2vw] flex items-center justify-center gap-[1vw] ${preview ? 'mt-3 gap-2' : ''}`}>
          <span
            className={`rounded-full font-bold uppercase tracking-widest ${preview ? 'px-3 py-1 text-[10px]' : 'px-[1.6vw] py-[0.5vw] text-[1.3vw]'}`}
            style={{ backgroundColor: c.color, color: style === 'gold' ? '#1a1300' : '#fff' }}
          >
            {c.badge || c.name}
          </span>
          {pax > 0 && (
            <span className={`text-white/70 ${preview ? 'text-xs' : 'text-[1.3vw]'}`}>
              {pax} orang
            </span>
          )}
        </div>
        {c.welcome_message && (
          <p className={`mx-auto mt-[2vw] max-w-[60vw] text-white/80 ${preview ? 'mt-3 text-sm' : 'text-[1.8vw]'} ${style === 'minimal' ? '' : 'font-serif italic'}`}>
            {c.welcome_message}
          </p>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[0.4vw] min-h-[3px]" style={{ backgroundColor: c.color }} />
    </div>
  );
}
