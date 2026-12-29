import { lazy, Suspense, useEffect, useReducer, useRef, useState } from 'react';
import useRemoteContent from '../hooks/useRemoteContent';
import { RECENT_SIZE } from './feed';
import { BASE_CSS, coupleNames, LEAVE_MS } from './shared';
import BungaTv from './skins/bunga';

// Lama kartu sambutan tampil; dipersingkat bila antrean panjang, minimal 4 detik.
const SHOW_MS = 8000;
const STEP_MS = 1500;
const MIN_MS = 4000;
const POINTER_IDLE_MS = 3000;

// Tampilan TV mengikuti desain undangan; selain bunga diunduh hanya bila dipakai.
const SKINS = {
  doodle: lazy(() => import('./skins/doodle/DoodleTv')),
  kecil: lazy(() => import('./skins/kecil/KecilTv')),
  pasundan: lazy(() => import('./skins/pasundan/PasundanTv')),
  scrapbook: lazy(() => import('./skins/scrapbook/ScrapbookTv')),
};
// /tv?tema=<nama> untuk pratinjau tanpa mengubah pilihan di admin.
const previewTheme = new URLSearchParams(window.location.search).get('tema');

function reducer(state, action) {
  switch (action.type) {
    case 'arrive': {
      const { row, at } = action;
      // Satu tamu cukup disambut sekali (pengaman; database sudah tidak mencatat scan ulang).
      if ([state.current, ...state.queue].some((item) => item && sameGuest(item, row))) return state;
      if (!state.current) return { current: row, since: at, leaving: false, queue: [] };
      return { ...state, queue: [...state.queue, row] };
    }
    case 'leave':
      return { ...state, leaving: true };
    case 'next': {
      const [next = null, ...rest] = state.queue;
      return { current: next, since: action.at, leaving: false, queue: rest };
    }
    case 'remove': {
      // Check-in direset: buang dari antrean; kartu yang sedang tampil langsung diganti.
      const queue = state.queue.filter((row) => row.id !== action.id);
      if (state.current?.id === action.id) {
        const [next = null, ...rest] = queue;
        return { current: next, since: action.at, leaving: false, queue: rest };
      }
      return queue.length === state.queue.length ? state : { ...state, queue };
    }
    default:
      return state;
  }
}

const guestKey = (row) => row.tamu_id ?? `log-${row.id}`;
const sameGuest = (a, b) => a.id === b.id || guestKey(a) === guestKey(b);

/** Daftar "baru tiba": terbaru di atas, satu baris per tamu. */
const mergeRecent = (list, rows) => {
  const byGuest = new Map(list.map((row) => [guestKey(row), row]));
  rows.forEach((row) => {
    const existing = byGuest.get(guestKey(row));
    if (!existing || existing.id < row.id) byGuest.set(guestKey(row), row);
  });
  return [...byGuest.values()].sort((a, b) => b.id - a.id).slice(0, RECENT_SIZE);
};

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** Layar TV tidak boleh tidur selama acara. */
function useWakeLock() {
  useEffect(() => {
    if (!navigator.wakeLock) return undefined;
    let lock = null;
    let stopped = false;
    const request = () => {
      if (stopped || document.visibilityState !== 'visible') return;
      navigator.wakeLock
        .request('screen')
        .then((value) => {
          if (stopped) value.release().catch(() => {});
          else lock = value;
        })
        .catch(() => {});
    };
    request();
    document.addEventListener('visibilitychange', request);
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', request);
      lock?.release().catch(() => {});
    };
  }, []);
}

/** true sebentar setelah mouse bergerak; dipakai untuk menyembunyikan kursor & tombol. */
function usePointerActive() {
  const [active, setActive] = useState(true);
  useEffect(() => {
    let timer = setTimeout(() => setActive(false), POINTER_IDLE_MS);
    const wake = () => {
      setActive(true);
      clearTimeout(timer);
      timer = setTimeout(() => setActive(false), POINTER_IDLE_MS);
    };
    window.addEventListener('pointermove', wake);
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', wake);
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
    };
  }, []);
  return active;
}

function useFullscreen() {
  const [fullscreen, setFullscreen] = useState(() => Boolean(document.fullscreenElement));
  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);
  return fullscreen;
}

/** feed: fungsi start(handlers) => stop, lihat startSupabaseFeed di feed.js. */
export default function TvScreen({ feed }) {
  const content = useRemoteContent();
  const [state, dispatch] = useReducer(reducer, { current: null, since: 0, leaving: false, queue: [] });
  const [recent, setRecent] = useState([]);
  const [status, setStatus] = useState('connecting');
  const [count, setCount] = useState(null);
  const now = useClock();
  const pointerActive = usePointerActive();
  const fullscreen = useFullscreen();
  useWakeLock();

  // Tamu yang masih antre belum boleh masuk daftar "baru tiba" saat daftar disamakan.
  const queueRef = useRef(state.queue);
  useEffect(() => {
    queueRef.current = state.queue;
  }, [state.queue]);

  useEffect(
    () =>
      feed({
        onArrival: (row, { announce }) => {
          // Tamu yang masih antre baru masuk daftar saat kartunya tampil.
          if (announce) dispatch({ type: 'arrive', row, at: Date.now() });
          else setRecent((list) => mergeRecent(list, [row]));
        },
        onRecent: (rows) => setRecent((list) => mergeRecent(list, rows)),
        onRemove: (id) => {
          dispatch({ type: 'remove', id, at: Date.now() });
          setRecent((list) => list.filter((row) => row.id !== id));
        },
        onSync: (rows) => {
          const waiting = new Set(queueRef.current.map((row) => row.id));
          setRecent(mergeRecent([], rows.filter((row) => !waiting.has(row.id))));
        },
        onStatus: setStatus,
        onCount: setCount,
      }),
    [feed]
  );

  // Durasi dihitung ulang saat antrean bertambah, jadi kartu yang sedang tampil ikut dipersingkat.
  const { current, since, queue } = state;
  useEffect(() => {
    if (current) setRecent((list) => mergeRecent(list, [current]));
  }, [current]);

  useEffect(() => {
    if (!current) return undefined;
    const duration = Math.max(MIN_MS, SHOW_MS - queue.length * STEP_MS);
    const remaining = Math.max(0, since + duration - Date.now());
    const leave = setTimeout(() => dispatch({ type: 'leave' }), Math.max(0, remaining - LEAVE_MS));
    const next = setTimeout(() => dispatch({ type: 'next', at: Date.now() }), remaining);
    return () => {
      clearTimeout(leave);
      clearTimeout(next);
    };
  }, [current, since, queue.length]);

  const couple = coupleNames(content);
  // Saat kartu terakhir memudar, sambutan utama muncul bersamaan; antara dua kartu tidak.
  const idleVisible = !current || (state.leaving && queue.length === 0);
  const canFullscreen = Boolean(document.fullscreenEnabled);

  // Tema dipilih setelah isi undangan dimuat, supaya tidak berkedip dari bunga ke tema lain.
  const themeName = previewTheme || content?.tema;
  const Skin = content ? SKINS[themeName] || BungaTv : null;
  const skinProps = {
    content,
    stage: { current, leaving: state.leaving, idleVisible },
    recent,
    now,
    count,
    status,
    couple,
  };

  return (
    <div className={`relative h-screen w-screen overflow-hidden ${pointerActive ? '' : 'cursor-none'}`}>
      <style>{BASE_CSS}</style>
      <Suspense fallback={null}>{Skin && <Skin {...skinProps} />}</Suspense>

      {canFullscreen && !fullscreen && pointerActive && (
        <button
          type="button"
          onClick={() => document.documentElement.requestFullscreen?.().catch(() => {})}
          className="absolute bottom-[3.4vw] left-[3.4vw] z-50 rounded-full border border-black/15 bg-white/90 px-5 py-2 font-sans text-sm tracking-wide text-neutral-700 shadow-sm backdrop-blur"
        >
          Layar penuh
        </button>
      )}
    </div>
  );
}
