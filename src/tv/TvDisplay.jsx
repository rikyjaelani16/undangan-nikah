import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import api from '../lib/backend';
import { useContent } from '../hooks';
import RequireStaff from '../admin/RequireStaff';
import WelcomeCard from './WelcomeCard';

function chime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = chime.ctx || (chime.ctx = new Ctx());
    [659.25, 783.99, 1046.5].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      const t = ctx.currentTime + i * 0.16;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 1.3);
    });
  } catch {
    /* tanpa suara */
  }
}

function Tv() {
  const [params] = useSearchParams();
  const [content] = useContent();
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState(null);
  const [recent, setRecent] = useState([]);
  const [total, setTotal] = useState({ guests: 0, pax: 0 });
  const queue = useRef([]);
  const lastId = useRef(null);
  const busy = useRef(false);
  const catFilter = (params.get('cat') || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const catKey = catFilter.join(',');

  const accept = useCallback(
    (r) => {
      const c = r.guest.category;
      if (c && c.show_on_tv === false) return false;
      if (catFilter.length && !catFilter.includes((c?.slug || '').toLowerCase())) return false;
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catKey]
  );

  const playNext = useCallback(() => {
    if (busy.current) return;
    const next = queue.current.shift();
    if (!next) return setCurrent(null);
    busy.current = true;
    setCurrent(next);
    if (content?.tv?.chime !== false) chime();
    const base = Number(next.guest.category?.tv_duration) || 7;
    const secs = queue.current.length > 3 ? Math.min(base, 4) : base;
    setTimeout(() => {
      busy.current = false;
      playNext();
    }, secs * 1000);
  }, [content]);

  const refresh = useCallback(async () => {
    const rows = await api.listRecentCheckins(30);
    const visible = rows.filter(accept);
    setRecent(visible.slice(0, 8));
    const guests = await api.listGuests();
    const ins = guests.filter((g) => g.checked_in_at);
    setTotal({ guests: ins.length, pax: ins.reduce((a, g) => a + (g.checked_in_pax || 0), 0) });
    const maxId = rows.reduce((m, r) => Math.max(m, Number(r.id)), 0);
    if (lastId.current === null) {
      lastId.current = maxId;
      return;
    }
    const fresh = visible.filter((r) => Number(r.id) > lastId.current).sort((a, b) => a.id - b.id);
    lastId.current = Math.max(lastId.current, maxId);
    if (fresh.length) {
      queue.current.push(...fresh);
      playNext();
    }
  }, [accept, playNext]);

  useEffect(() => {
    if (!started) return;
    refresh();
    const off = api.subscribeCheckins(refresh);
    const poll = setInterval(refresh, 8000); // cadangan bila realtime terputus
    return () => {
      off();
      clearInterval(poll);
    };
  }, [started, refresh]);

  useEffect(() => {
    let lock;
    if (started && 'wakeLock' in navigator) navigator.wakeLock.request('screen').then((l) => (lock = l)).catch(() => {});
    return () => lock?.release?.();
  }, [started]);

  if (!content) return <div className="h-screen bg-black" />;
  const { couple, tv } = content;

  if (!started)
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-6 bg-black p-6 text-center">
        <p className="font-script text-6xl">
          {couple.bride.nickname} &amp; {couple.groom.nickname}
        </p>
        <p className="max-w-lg text-muted">
          Layar sambutan tamu. Tekan tombol di bawah untuk masuk layar penuh & mengaktifkan suara.
          {catFilter.length > 0 && (
            <>
              <br />
              Filter kategori: <b className="text-white">{catFilter.join(', ')}</b>
            </>
          )}
        </p>
        <button
          className="btn-primary px-8 py-3 text-lg"
          onClick={() => {
            document.documentElement.requestFullscreen?.().catch(() => {});
            chime();
            setStarted(true);
          }}
        >
          ▶ Mulai Layar TV
        </button>
        <p className="text-xs text-muted">Tips: tambahkan ?cat=vip,keluarga di URL untuk TV khusus kategori tertentu.</p>
      </div>
    );

  return (
    <div className="relative h-screen w-screen cursor-none overflow-hidden bg-black text-white">
      <img src={tv.background || content.hero_image} alt="" className="absolute inset-0 h-full w-full animate-kenburns object-cover opacity-30" onError={(e) => (e.currentTarget.style.display = 'none')} />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/40" />

      {/* IDLE */}
      <div className={`absolute inset-0 flex flex-col items-center justify-center p-[4vw] text-center transition-opacity duration-700 ${current ? 'opacity-0' : 'opacity-100'}`}>
        <img src="/images/NIKAHFIX.webp" alt="" className="mb-[2vw] w-[10vw] min-w-[90px]" />
        <p className="text-[1.5vw] uppercase tracking-[0.5em] text-white/70">{tv.headline}</p>
        <p className="mt-[1vw] font-script text-[9vw] leading-none">
          {couple.bride.nickname} <span className="text-brand">&amp;</span> {couple.groom.nickname}
        </p>
        <p className="mt-[1vw] font-serif text-[2vw] italic text-white/80">{tv.subline}</p>
        <p className="mt-[0.5vw] text-[1.4vw] text-white/60">{content.date_label}</p>
        {tv.idle_text && <p className="mt-[3vw] animate-pulse text-[1.4vw] text-white/70">{tv.idle_text}</p>}
      </div>

      {/* WELCOME */}
      {current && (
        <div key={current.id} className="absolute inset-0">
          <WelcomeCard guest={current.guest} pax={current.pax} category={current.guest.category} />
        </div>
      )}

      {/* FOOTER */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-[2vw]">
        {tv.show_counter !== false ? (
          <div className="rounded-xl bg-black/60 px-[1.5vw] py-[1vw] backdrop-blur">
            <p className="text-[0.9vw] uppercase tracking-widest text-white/60">Tamu hadir</p>
            <p className="text-[2.6vw] font-extrabold leading-none">
              {total.guests} <span className="text-[1.2vw] font-normal text-white/60">undangan · {total.pax} orang</span>
            </p>
          </div>
        ) : (
          <span />
        )}
        {tv.show_recent !== false && recent.length > 0 && (
          <div className="flex max-w-[60vw] flex-wrap justify-end gap-[0.6vw]">
            {recent.slice(0, 6).map((r) => (
              <span key={r.id} className="flex items-center gap-[0.5vw] rounded-full bg-black/60 px-[1vw] py-[0.4vw] text-[1vw] backdrop-blur">
                <span className="h-[0.6vw] w-[0.6vw] rounded-full" style={{ backgroundColor: r.guest.category?.color || '#fff' }} />
                {r.guest.name}{r.guest.organization ? ` · ${r.guest.organization}` : ''}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TvDisplay() {
  return (
    <RequireStaff>
      <Tv />
    </RequireStaff>
  );
}
