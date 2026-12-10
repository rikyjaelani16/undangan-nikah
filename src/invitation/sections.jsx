import { displayName } from '../lib/guest';
import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import badwords from 'indonesian-badwords';
import api from '../lib/backend';
import { checkinUrl } from '../lib/code';
import { Img, QrImage, copyText, useToast } from '../ui';
import QRCode from 'qrcode';

const paragraphs = (text) =>
  String(text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

const formatEventDate = (d) =>
  d ? new Date(`${d}T00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';

function Reveal({ children, className = '' }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return setShown(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShown(true), io.disconnect()), { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section ref={ref} className={`${shown ? 'animate-fadeUp' : 'opacity-0'} ${className}`}>
      {children}
    </section>
  );
}

// ---------------------------------------------------------------- TITLE
export function TitleInfo({ content, guest, guestName }) {
  const { couple } = content;
  const year = (content.wedding_datetime || '').slice(0, 4);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <img src="/favicon.ico" alt="" width={18} height={18} />
        <span className="mt-0.5 text-xs tracking-[0.3em] text-muted">DOCUMENTER</span>
      </div>
      <h1 className="text-2xl font-extrabold leading-7">
        {couple.bride.nickname} &amp; {couple.groom.nickname}: Sebelum Hari H
      </h1>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-green-500">100% match</span>
        <span className="rounded-sm bg-[#4D4D4D] px-1 text-xs">SU</span>
        <span>{year}</span>
        <span>1h 26m</span>
        <img src="/images/4k-icon.png" width={16} height={16} alt="4K" />
        <img src="/images/hd-icon.png" width={16} height={16} alt="HD" />
      </div>
      <div className="w-fit rounded bg-brand px-2 py-1 text-xs font-bold">Coming soon · {content.date_label}</div>

      {(guest || guestName) && (
        <div className="mt-3 rounded-lg border border-white/10 bg-white/5 p-3">
          <p className="text-[11px] uppercase tracking-widest text-muted">Kepada Yth.</p>
          <p className="text-lg font-bold leading-6">
            {guest ? displayName(guest) : guestName}
          </p>
          {guest?.category && (
            <span
              className="chip mt-1"
              style={{ backgroundColor: `${guest.category.color}26`, color: guest.category.color }}
            >
              {guest.category.badge || guest.category.name}
            </span>
          )}
        </div>
      )}

      <p className="pt-2 text-sm leading-[1.35rem]">{content.intro}</p>
      {content.quote && (
        <p className="text-[11px] italic leading-4 text-muted">
          {content.quote} {content.quote_source && <span className="not-italic">({content.quote_source})</span>}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- COUNTDOWN
export function Countdown({ target }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ts = new Date(target).getTime();
  if (!target || Number.isNaN(ts)) return null;
  const diff = ts - now;
  if (diff <= 0) {
    const sameDay = new Date(ts).toDateString() === new Date(now).toDateString();
    return (
      <div className="rounded-lg bg-gradient-to-r from-brand/30 to-transparent p-4 text-center font-semibold">
        {sameDay ? 'Hari bahagia telah tiba! 🎉' : 'Terima kasih atas doa dan kehadirannya 🤍'}
      </div>
    );
  }
  const units = [
    ['Hari', Math.floor(diff / 864e5)],
    ['Jam', Math.floor((diff / 36e5) % 24)],
    ['Menit', Math.floor((diff / 6e4) % 60)],
    ['Detik', Math.floor((diff / 1e3) % 60)],
  ];
  return (
    <div className="grid grid-cols-4 gap-2">
      {units.map(([label, v]) => (
        <div key={label} className="rounded-lg bg-panel2 py-3 text-center">
          <div className="text-2xl font-extrabold tabular-nums">{String(v).padStart(2, '0')}</div>
          <div className="text-[10px] uppercase tracking-widest text-muted">{label}</div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- BREAKING NEWS
export function BreakingNews({ content }) {
  return (
    <Reveal>
      <h2 className="section-title">Breaking News</h2>
      {content.breaking_news_img && <Img className="w-full rounded-md object-cover" src={content.breaking_news_img} />}
      <div className="mt-3 space-y-3 text-sm italic leading-[1.3rem] text-muted">
        {paragraphs(content.breaking_news).map((p, i) => (
          <p key={i} className="whitespace-pre-line">
            {p}
          </p>
        ))}
      </div>
    </Reveal>
  );
}

// ---------------------------------------------------------------- EVENTS
function gcalLink(ev, content) {
  const fmt = (d, t) => `${d.replaceAll('-', '')}T${(t || '00:00').replace(':', '')}00`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${ev.name} ${content.couple.bride.nickname} & ${content.couple.groom.nickname}`,
    dates: `${fmt(ev.date, ev.start)}/${fmt(ev.date, ev.end || ev.start)}`,
    ctz: 'Asia/Jakarta',
    location: [ev.venue, ev.address].filter(Boolean).join(', '),
    details: 'Undangan pernikahan',
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function Events({ content }) {
  if (!content.events?.length) return null;
  return (
    <Reveal>
      <h2 className="section-title">Save The Date</h2>
      <div className="space-y-3">
        {content.events.map((ev, i) => (
          <div key={i} className="overflow-hidden rounded-lg bg-panel2">
            <div className="flex items-center justify-between bg-gradient-to-r from-brand/40 to-transparent px-4 py-2">
              <span className="font-bold">{ev.name}</span>
              <span className="text-xs text-white/70">Episode {i + 1}</span>
            </div>
            <div className="space-y-1 px-4 py-3 text-sm">
              <p>📅 {formatEventDate(ev.date)}</p>
              <p>
                🕗 {ev.start}
                {ev.end ? ` – ${ev.end}` : ' – selesai'} {content.timezone_label}
              </p>
              {ev.venue && <p className="font-semibold">📍 {ev.venue}</p>}
              {ev.address && <p className="text-xs text-muted">{ev.address}</p>}
              <div className="flex gap-2 pt-2">
                {ev.maps_url && (
                  <a className="btn-light btn-sm" href={ev.maps_url} target="_blank" rel="noreferrer">
                    Lihat Lokasi
                  </a>
                )}
                {ev.date && (
                  <a className="btn-ghost btn-sm" href={gcalLink(ev, content)} target="_blank" rel="noreferrer">
                    + Kalender
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}

// ---------------------------------------------------------------- BRIDE & GROOM
export function BrideGroom({ content }) {
  const person = (p, role) => (
    <div>
      <Img src={p.photo} className="aspect-[3/4] w-full rounded-md object-cover" alt={p.name} />
      <h4 className="mt-2 text-sm font-semibold">{p.name}</h4>
      <p className="mt-1 text-xs leading-4 text-muted">
        {role} dari Bapak {p.father} &amp; Ibu {p.mother}
      </p>
      {p.instagram && (
        <a className="mt-1 block text-xs text-white/80 underline" href={`https://instagram.com/${p.instagram.replace('@', '')}`} target="_blank" rel="noreferrer">
          @{p.instagram.replace('@', '')}
        </a>
      )}
    </div>
  );
  return (
    <Reveal>
      <h2 className="section-title">Bride and Groom</h2>
      <div className="grid grid-cols-2 gap-4">
        {person(content.couple.bride, 'Putri')}
        {person(content.couple.groom, 'Putra')}
      </div>
    </Reveal>
  );
}

// ---------------------------------------------------------------- LOVE STORY
export function LoveStory({ content }) {
  if (!content.love_story?.length) return null;
  return (
    <Reveal>
      <h2 className="section-title">Our Love Story</h2>
      <div className="space-y-4">
        {content.love_story.map((item, i) => (
          <div key={i}>
            <div className="grid grid-cols-2 gap-3">
              <Img className="h-[100px] w-full rounded-md object-cover" src={item.image_url} />
              <div className="flex items-center">
                <div>
                  <p className="mb-1 text-sm font-medium leading-5 tracking-tight">{item.title}</p>
                  {item.duration && <p className="text-xs text-muted">{item.duration}</p>}
                </div>
              </div>
            </div>
            <p className="mt-2 text-xs leading-5 text-muted">{item.description}</p>
          </div>
        ))}
      </div>
    </Reveal>
  );
}

// ---------------------------------------------------------------- GALLERY
export function Gallery({ content }) {
  const [idx, setIdx] = useState(-1);
  const list = content.gallery || [];
  if (!list.length) return null;
  return (
    <Reveal>
      <h2 className="section-title">Our Gallery</h2>
      <div className="grid grid-cols-3 gap-2">
        {list.map((src, i) => (
          <button key={i} onClick={() => setIdx(i)} className="overflow-hidden rounded-md">
            <Img src={src} className="aspect-[3/4] w-full object-cover transition hover:scale-105" />
          </button>
        ))}
      </div>
      {idx >= 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95" onClick={() => setIdx(-1)}>
          <button className="absolute right-4 top-4 text-2xl" aria-label="Tutup">
            ✕
          </button>
          <button
            className="absolute left-2 p-3 text-3xl"
            onClick={(e) => (e.stopPropagation(), setIdx((idx - 1 + list.length) % list.length))}
            aria-label="Sebelumnya"
          >
            ‹
          </button>
          <Img src={list[idx]} className="max-h-[85vh] max-w-[92vw] rounded object-contain" onClick={(e) => e.stopPropagation()} />
          <button
            className="absolute right-2 p-3 text-3xl"
            onClick={(e) => (e.stopPropagation(), setIdx((idx + 1) % list.length))}
            aria-label="Berikutnya"
          >
            ›
          </button>
        </div>
      )}
    </Reveal>
  );
}

// ---------------------------------------------------------------- RSVP
export function Rsvp({ guest, onChange }) {
  const toast = useToast();
  const answered = guest.rsvp_status && guest.rsvp_status !== 'pending';
  const [editing, setEditing] = useState(!answered);
  const [status, setStatus] = useState(guest.rsvp_status === 'no' ? 'no' : 'yes');
  const [pax, setPax] = useState(guest.rsvp_pax || 1);
  const [message, setMessage] = useState(guest.rsvp_message || '');
  const [busy, setBusy] = useState(false);
  const max = Math.max(1, guest.max_pax || 1);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.submitRsvp(guest.code, { status, pax, message });
      onChange({ ...guest, ...res, rsvp_message: message });
      setEditing(false);
      toast('Terima kasih, konfirmasi tersimpan 🙏');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Reveal>
      <h2 className="section-title">Konfirmasi Kehadiran</h2>
      {!editing ? (
        <div className="rounded-lg bg-panel2 p-4 text-sm">
          {guest.rsvp_status === 'yes' ? (
            <p>
              ✅ Anda akan <b>hadir</b> bersama <b>{guest.rsvp_pax} orang</b>. Sampai jumpa di hari bahagia kami!
            </p>
          ) : (
            <p>🙏 Anda berhalangan hadir. Terima kasih atas doa dan restunya.</p>
          )}
          <button className="mt-3 text-xs text-muted underline" onClick={() => setEditing(true)}>
            Ubah konfirmasi
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3 rounded-lg bg-panel2 p-4">
          <div className="grid grid-cols-2 gap-2">
            {[
              ['yes', 'Hadir'],
              ['no', 'Tidak hadir'],
            ].map(([v, l]) => (
              <button
                type="button"
                key={v}
                onClick={() => setStatus(v)}
                className={`rounded-md border py-2 text-sm font-semibold transition ${status === v ? 'border-brand bg-brand' : 'border-white/15 bg-transparent text-white/80'}`}
              >
                {l}
              </button>
            ))}
          </div>
          {status === 'yes' && (
            <div>
              <label className="label">Jumlah tamu (maks. {max})</label>
              <div className="flex items-center gap-3">
                <button type="button" className="btn-ghost h-9 w-9 p-0" onClick={() => setPax(Math.max(1, pax - 1))}>
                  −
                </button>
                <span className="w-8 text-center text-lg font-bold">{pax}</span>
                <button type="button" className="btn-ghost h-9 w-9 p-0" onClick={() => setPax(Math.min(max, pax + 1))}>
                  +
                </button>
                <span className="text-sm text-muted">orang</span>
              </div>
            </div>
          )}
          <div>
            <label className="label">Catatan (opsional)</label>
            <input className="input" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={200} />
          </div>
          <button disabled={busy} className="btn-primary w-full">
            {busy ? 'Menyimpan…' : 'Kirim Konfirmasi'}
          </button>
        </form>
      )}
    </Reveal>
  );
}

// ---------------------------------------------------------------- TICKET / QR
async function downloadTicket({ guest, content }) {
  const W = 720;
  const H = 1080;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#2a0a0c');
  grad.addColorStop(1, '#000');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#E50914';
  ctx.fillRect(0, 0, W, 10);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#A3A1A1';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText('E-TICKET UNDANGAN', W / 2, 80);
  ctx.fillStyle = '#fff';
  ctx.font = '700 46px "Playfair Display", serif';
  ctx.fillText(`${content.couple.bride.nickname} & ${content.couple.groom.nickname}`, W / 2, 145);
  ctx.font = '400 24px Inter, sans-serif';
  ctx.fillStyle = '#ddd';
  ctx.fillText(content.date_label || '', W / 2, 190);
  const qr = await QRCode.toDataURL(checkinUrl(guest.code), { width: 440, margin: 2 });
  const img = new Image();
  img.src = qr;
  await img.decode();
  ctx.fillStyle = '#fff';
  ctx.fillRect(W / 2 - 230, 240, 460, 460);
  ctx.drawImage(img, W / 2 - 220, 250, 440, 440);
  ctx.fillStyle = '#fff';
  ctx.font = '700 40px Inter, sans-serif';
  ctx.fillText(displayName(guest).slice(0, 32), W / 2, 790);
  if (guest.category) {
    ctx.fillStyle = guest.category.color;
    ctx.font = '700 24px Inter, sans-serif';
    ctx.fillText((guest.category.badge || guest.category.name).toUpperCase(), W / 2, 835);
  }
  ctx.fillStyle = '#A3A1A1';
  ctx.font = '400 22px Inter, sans-serif';
  ctx.fillText(`Kode: ${guest.code}  ·  ${guest.rsvp_pax || guest.max_pax} orang`, W / 2, 885);
  ctx.fillText('Tunjukkan QR ini kepada penerima tamu', W / 2, 960);
  const a = document.createElement('a');
  a.href = c.toDataURL('image/png');
  a.download = `undangan-${guest.code}.png`;
  a.click();
}

export function Ticket({ guest, content }) {
  return (
    <Reveal>
      <h2 className="section-title">E-Ticket Check-in</h2>
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-b from-[#2a0a0c] to-panel2 p-5 text-center ring-1 ring-white/10">
        <div className="absolute inset-x-0 top-0 h-1 bg-brand" />
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted">Admit · {guest.rsvp_pax || guest.max_pax} orang</p>
        <div className="mx-auto mt-3 w-fit rounded-lg bg-white p-2">
          <QrImage value={checkinUrl(guest.code)} size={200} />
        </div>
        <p className="mt-3 text-lg font-bold">
          {displayName(guest)}
        </p>
        {guest.category && (
          <p className="text-xs font-bold tracking-widest" style={{ color: guest.category.color }}>
            {(guest.category.badge || guest.category.name).toUpperCase()}
          </p>
        )}
        <p className="mt-1 font-mono text-xs text-muted">{guest.code}</p>
        <p className="mt-3 text-xs text-white/70">Tunjukkan QR ini kepada penerima tamu saat tiba di lokasi. Simpan/screenshot agar bisa dibuka tanpa internet.</p>
        <button className="btn-light btn-sm mt-3" onClick={() => downloadTicket({ guest, content })}>
          ⬇ Simpan E-Ticket
        </button>
        {guest.checked_in_at && <p className="mt-3 text-xs text-green-400">✓ Sudah check-in. Selamat menikmati acara!</p>}
      </div>
    </Reveal>
  );
}

// ---------------------------------------------------------------- GIFT
export function Gift({ content }) {
  const toast = useToast();
  if (!content.gifts?.length && !content.gift_address) return null;
  return (
    <Reveal>
      <h2 className="section-title">Wedding Gift</h2>
      <p className="mb-3 text-xs leading-5 text-muted">Doa restu Anda adalah hadiah terindah. Namun bila ingin memberi tanda kasih, dapat melalui:</p>
      <div className="space-y-2">
        {content.gifts.map((g, i) => (
          <div key={i} className="flex items-center justify-between rounded-lg bg-panel2 p-3">
            <div>
              <p className="text-xs font-bold text-muted">{g.bank}</p>
              <p className="font-mono text-base tracking-wider">{g.number}</p>
              <p className="text-xs">a.n. {g.holder}</p>
            </div>
            <button
              className="btn-ghost btn-sm"
              onClick={async () => {
                await copyText(g.number);
                toast('Nomor rekening disalin');
              }}
            >
              Salin
            </button>
          </div>
        ))}
        {content.gift_address && (
          <div className="rounded-lg bg-panel2 p-3 text-sm">
            <p className="text-xs font-bold text-muted">Kirim kado ke</p>
            <p className="whitespace-pre-line">{content.gift_address}</p>
          </div>
        )}
      </div>
    </Reveal>
  );
}

// ---------------------------------------------------------------- MAP
export function MapSection({ content }) {
  if (!content.maps_embed_url && !content.maps_url) return null;
  return (
    <Reveal className="text-center">
      {content.maps_embed_url && (
        <iframe
          title="Lokasi"
          src={content.maps_embed_url}
          className="h-56 w-full rounded-md border-0"
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
        />
      )}
      {content.maps_url && (
        <a className="mt-2 inline-block text-sm underline" href={content.maps_url} target="_blank" rel="noreferrer">
          Lihat Lokasi di Google Maps
        </a>
      )}
    </Reveal>
  );
}

// ---------------------------------------------------------------- WISHES
const COLORS = ['#E50914', '#ffdb58', '#6bc76b', '#48cae4', '#c77dff'];
const WishItem = forwardRef(({ name, message, color }, ref) => (
  <div ref={ref} className="flex gap-2">
    <img width={28} height={28} src="/images/face.png" style={{ backgroundColor: color, minWidth: 28 }} className="h-7 rounded-sm" alt="" />
    <div>
      <p className="-mt-0.5 text-sm font-medium">{name}</p>
      <p className="text-xs leading-5 text-muted">{message}</p>
    </div>
  </div>
));
WishItem.displayName = 'WishItem';

export function Wishes({ guest, defaultName }) {
  const [list, setList] = useState([]);
  const [name, setName] = useState(defaultName || '');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lastRef = useRef(null);

  const load = () => api.listWishes().then(setList).catch(() => {});
  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return setError('Nama minimal 2 karakter');
    if (message.trim().length < 5) return setError('Ucapan minimal 5 karakter');
    if (badwords.flag(name)) return setError('Mohon gunakan nama yang sopan');
    setBusy(true);
    setError('');
    try {
      await api.postWish({ code: guest?.code, name: name.trim(), message: badwords.censor(message.trim()), color: COLORS[list.length % COLORS.length] });
      setMessage('');
      await load();
      setTimeout(() => lastRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 200);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const count = useMemo(() => list.length, [list]);
  return (
    <Reveal>
      <h2 className="section-title">Wish for the couple {count ? <span className="text-sm font-normal text-muted">({count})</span> : null}</h2>
      <div className="no-scrollbar max-h-80 space-y-4 overflow-auto">
        {list.map((w, i) => (
          <WishItem key={w.id ?? i} {...w} ref={i === list.length - 1 ? lastRef : null} />
        ))}
        {!list.length && <p className="text-sm text-muted">Jadilah yang pertama memberi ucapan 💌</p>}
      </div>
      <form onSubmit={submit} className="mt-4 space-y-3">
        {error && <div className="text-sm text-red-400">{error}</div>}
        <div>
          <label className="label">Nama</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required />
        </div>
        <div>
          <label className="label">Ucapan & doa</label>
          <textarea className="input" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} required />
        </div>
        <button disabled={busy} className="btn-light w-full">
          {busy ? 'Mengirim…' : 'Kirim Ucapan'}
        </button>
      </form>
    </Reveal>
  );
}

// ---------------------------------------------------------------- MUSIC
export function SongButton({ src, playing, setPlaying }) {
  const ref = useRef(null);
  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    if (playing) a.play().catch(() => setPlaying(false));
    else a.pause();
  }, [playing, setPlaying]);
  useEffect(() => {
    const onVis = () => document.hidden && ref.current?.pause();
    const onShow = () => !document.hidden && playing && ref.current?.play().catch(() => {});
    document.addEventListener('visibilitychange', onVis);
    document.addEventListener('visibilitychange', onShow);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      document.removeEventListener('visibilitychange', onShow);
    };
  }, [playing]);
  if (!src) return null;
  return (
    <>
      <audio ref={ref} src={src} loop preload="auto" />
      <button
        onClick={() => setPlaying(!playing)}
        className="fixed bottom-5 right-5 z-40 flex h-10 w-10 items-center justify-center rounded-full bg-black/80 ring-1 ring-white/20 backdrop-blur"
        aria-label={playing ? 'Matikan musik' : 'Putar musik'}
      >
        <svg className={playing ? 'animate-spin [animation-duration:3s]' : ''} width="26" height="26" viewBox="0 0 64 64" fill="#fff">
          <circle cx="32" cy="32" r="28" fill="none" stroke="#fff" strokeWidth="4" />
          <circle cx="32" cy="32" r="8" />
          <path d="M32 8a24 24 0 0 1 24 24" stroke="#E50914" strokeWidth="4" fill="none" />
        </svg>
      </button>
    </>
  );
}
