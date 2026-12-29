import { useEffect, useRef, useState } from 'react';
import useRemoteContent from '../hooks/useRemoteContent';
import { buildFrame, paintFrame, PHOTO, PHOTO_COUNTS, renderPhoto, safeFileName, snapshot } from './frames';
import { boothTheme, coupleOf, themeKeyOf } from './themes';
import { checkAccess, NAME_MAX, newPhotoId, savePhoto } from './upload';

const params = new URLSearchParams(window.location.search);
// /booth?tema=<nama> untuk pratinjau tanpa mengubah pilihan di admin.
const previewTheme = params.get('tema');
// Kode akses dari QR poster. Tanpa kode yang berlaku, halaman terkunci.
const accessKey = (params.get('k') || '').trim().toLowerCase();
// Pratinjau lokal tanpa kode (/booth?demo=1) hanya saat `npm run dev`.
const DEMO = import.meta.env.DEV && params.has('demo');
const NAME_KEY = 'booth-nama';
// Pratinjau kamera dilukis lebih kecil dari foto jadi agar ringan di HP.
const PREVIEW_SCALE = 0.6;
const UI_FONT = '"Jost Variable", system-ui, sans-serif';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Posisi kotak foto dalam persen bingkai, untuk elemen yang ditumpuk di atas pratinjau. */
const slotBox = (hole) => ({
  left: `${(hole.x / PHOTO.w) * 100}%`,
  top: `${(hole.y / PHOTO.h) * 100}%`,
  width: `${(hole.w / PHOTO.w) * 100}%`,
  height: `${(hole.h / PHOTO.h) * 100}%`,
});

function readStoredName() {
  try {
    return localStorage.getItem(NAME_KEY) || '';
  } catch {
    return '';
  }
}

function storeName(value) {
  try {
    localStorage.setItem(NAME_KEY, value);
  } catch {
    // Mode privat: nama tidak diingat, tidak apa-apa.
  }
}

const cameraSupported = () => Boolean(window.isSecureContext && navigator.mediaDevices?.getUserMedia);

/** Lembar bagikan (Simpan ke Foto/Galeri) hanya di HP; di laptop cukup unduh. */
function canShareFiles() {
  try {
    const probe = new File([new Blob(['x'], { type: 'image/jpeg' })], 'foto.jpg', { type: 'image/jpeg' });
    return Boolean(navigator.canShare?.({ files: [probe] })) && window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function readImage(file) {
  if (window.createImageBitmap) {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      // Lanjut ke <img> di bawah.
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function cameraMessage(error) {
  if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') {
    return 'Izin kamera ditolak. Izinkan kamera untuk situs ini di pengaturan browser, atau pilih foto dari galeri.';
  }
  if (error?.name === 'NotFoundError' || error?.name === 'OverconstrainedError') {
    return 'Kamera tidak ditemukan di perangkat ini. Pilih foto dari galeri saja.';
  }
  if (error?.name === 'NotReadableError') {
    return 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu lalu coba lagi.';
  }
  return 'Kamera tidak bisa dibuka. Pilih foto dari galeri saja.';
}

function useCamera(facing) {
  const videoRef = useRef(null);
  const [state, setState] = useState({ status: 'starting', error: '', cameras: 1 });

  useEffect(() => {
    let stream = null;
    let stopped = false;
    setState((previous) => ({ ...previous, status: 'starting', error: '' }));
    navigator.mediaDevices
      .getUserMedia({
        audio: false,
        video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } },
      })
      .then(async (media) => {
        if (stopped) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = media;
        const video = videoRef.current;
        video.srcObject = media;
        await video.play().catch(() => {});
        const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
        if (!stopped) {
          setState({ status: 'live', error: '', cameras: devices.filter((device) => device.kind === 'videoinput').length });
        }
      })
      .catch((error) => {
        if (!stopped) setState({ status: 'error', error: cameraMessage(error), cameras: 1 });
      });
    return () => {
      stopped = true;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [facing]);

  return [videoRef, state];
}

/** Lebar x tinggi terbesar ber-rasio 2:3 yang muat di elemen. */
function useFitSize(ref) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const fitWidth = Math.min(width, (height * PHOTO.w) / PHOTO.h);
      setSize({ width: Math.floor(fitWidth), height: Math.floor((fitWidth * PHOTO.h) / PHOTO.w) });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

function Button({ theme, variant = 'primary', className = '', ...props }) {
  const style =
    variant === 'primary'
      ? { backgroundColor: theme.accent, color: theme.accentInk, borderColor: theme.accent }
      : { backgroundColor: 'transparent', color: theme.accent, borderColor: theme.accent };
  return (
    <button
      type="button"
      className={`min-h-[48px] rounded-full border-2 px-6 text-base font-medium transition active:scale-[0.98] disabled:opacity-50 ${className}`}
      style={style}
      {...props}
    />
  );
}

function Names({ theme, content, className = '' }) {
  const [first, second] = coupleOf(content);
  return (
    <h1
      className={`leading-tight ${className}`}
      style={{ fontFamily: theme.names.family, fontStyle: theme.names.style, fontWeight: theme.names.weight, color: theme.names.color }}
    >
      {first}
      {second && (
        <>
          <span style={{ fontFamily: theme.amp.family, color: theme.amp.color }}> &amp; </span>
          {second}
        </>
      )}
    </h1>
  );
}

function FramePreview({ frame, className = '' }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !frame) return;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / PHOTO.w, 0, 0, canvas.width / PHOTO.w, 0, 0);
    paintFrame(ctx, frame, [], { labels: true });
  }, [frame]);
  return <canvas ref={canvasRef} width={360} height={540} aria-hidden="true" className={`block shadow-lg ${className}`} />;
}

function Page({ theme, children }) {
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-md flex-col items-center gap-6 px-6 py-10 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.4em]" style={{ color: theme.accent }}>
        Photo Booth
      </p>
      {children}
    </main>
  );
}

function Gate({ theme, content, status }) {
  return (
    <Page theme={theme}>
      {content && <Names theme={theme} content={content} className="-mt-3 text-5xl" />}
      {status === 'checking' && (
        <p role="status" className="py-10 text-sm" style={{ color: theme.muted }}>
          Memeriksa akses…
        </p>
      )}
      {status === 'locked' && (
        <div className="space-y-3 rounded-3xl border-2 px-6 py-8" style={{ borderColor: `${theme.accent}40` }}>
          <svg viewBox="0 0 24 24" className="mx-auto h-12 w-12" fill="none" stroke={theme.accent} strokeWidth="1.6" aria-hidden="true">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3" strokeLinecap="round" />
          </svg>
          <h2 className="text-lg font-medium" style={{ color: theme.ink }}>
            Scan QR di area photo booth
          </h2>
          <p className="text-[15px] leading-relaxed" style={{ color: theme.muted }}>
            Halaman ini hanya bisa dibuka lewat QR pada poster photo booth di lokasi acara. Arahkan kamera HP ke QR itu.
          </p>
          <p className="text-xs leading-relaxed" style={{ color: theme.muted }}>
            Sudah scan tapi tetap muncul pesan ini? Photo booth mungkin sedang ditutup; tanyakan ke panitia.
          </p>
        </div>
      )}
      {status === 'error' && (
        <div className="space-y-4">
          <p role="alert" className="text-[15px] leading-relaxed" style={{ color: '#8A2A20' }}>
            Akses photo booth belum bisa diperiksa. Periksa sinyal internet, lalu muat ulang halaman ini.
          </p>
          <Button theme={theme} onClick={() => window.location.reload()}>
            Muat Ulang
          </Button>
        </div>
      )}
    </Page>
  );
}

function Intro({ theme, content, frames, count, setCount, filled, nama, setNama, error, onCamera, onGallery, onReset }) {
  const ready = Boolean(frames[count]);
  return (
    <Page theme={theme}>
      <Names theme={theme} content={content} className="-mt-3 text-5xl" />

      <fieldset className="w-full" disabled={filled > 0}>
        <legend className="mb-3 w-full text-sm" style={{ color: theme.muted }}>
          Pilih bingkai
        </legend>
        <div className="grid grid-cols-2 gap-4">
          {PHOTO_COUNTS.map((value) => {
            const selected = count === value;
            return (
              <label
                key={value}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 p-3 transition"
                style={{
                  borderColor: selected ? theme.accent : `${theme.accent}26`,
                  backgroundColor: selected ? '#FFFFFF99' : 'transparent',
                }}
              >
                <input
                  type="radio"
                  name="jumlah-foto"
                  className="sr-only"
                  checked={selected}
                  onChange={() => setCount(value)}
                />
                {frames[value] ? (
                  <FramePreview frame={frames[value]} className="w-full max-w-[9.5rem]" />
                ) : (
                  <span className="flex aspect-[2/3] w-full items-center justify-center text-xs opacity-60">Menyiapkan…</span>
                )}
                <span className="text-sm font-medium" style={{ color: selected ? theme.accent : theme.muted }}>
                  {value} Foto
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {filled > 0 ? (
        <p role="status" className="text-[15px] leading-relaxed" style={{ color: theme.ink }}>
          Foto {filled} dari {count} siap. Ambil atau pilih foto ke-{filled + 1}.{' '}
          <button type="button" className="underline" onClick={onReset}>
            Mulai ulang
          </button>
        </p>
      ) : (
        <p className="text-[15px] leading-relaxed" style={{ color: theme.muted }}>
          Berfoto dengan bingkai pernikahan kami, lalu simpan fotonya di HP kamu. Salinannya juga terkirim untuk kami
          sebagai kenang-kenangan.
        </p>
      )}

      <label className="block w-full text-left">
        <span className="mb-1 block text-sm" style={{ color: theme.muted }}>
          Nama kamu (opsional)
        </span>
        <input
          value={nama}
          maxLength={NAME_MAX}
          autoComplete="name"
          onChange={(event) => setNama(event.target.value)}
          placeholder="mis. Budi & keluarga"
          className="w-full rounded-full border-2 bg-white/70 px-5 py-3 text-base outline-none focus:bg-white"
          style={{ borderColor: `${theme.accent}55`, color: theme.ink }}
        />
      </label>
      {error && (
        <p
          role="alert"
          className="w-full rounded-2xl border px-4 py-3 text-sm"
          style={{ borderColor: '#B03A2E55', color: '#8A2A20', backgroundColor: '#FFF4F2' }}
        >
          {error}
        </p>
      )}
      <div className="flex w-full flex-col gap-3">
        <Button theme={theme} disabled={!ready} onClick={onCamera}>
          Buka Kamera
        </Button>
        <Button theme={theme} variant="outline" disabled={!ready} onClick={onGallery}>
          {count > 1 && filled === 0 ? 'Pilih dari Galeri (1–2 foto)' : 'Pilih dari Galeri'}
        </Button>
      </div>
    </Page>
  );
}

function Camera({ theme, frame, sources, busy: composing, onCapture, onBack, onGallery }) {
  const [facing, setFacing] = useState('user');
  const [videoRef, camera] = useCamera(facing);
  const canvasRef = useRef(null);
  const areaRef = useRef(null);
  const size = useFitSize(areaRef);
  const [timer, setTimer] = useState(true);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(false);
  const [message, setMessage] = useState('');
  const mounted = useRef(true);
  const mirror = facing === 'user';
  const filled = sources.length;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Pratinjau langsung: foto yang sudah diambil di kotaknya, kamera di kotak berikutnya.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let frameId = 0;
    const draw = () => {
      const video = videoRef.current;
      const live = video && video.readyState >= 2 ? { source: video, mirror } : null;
      const items = frame.holes.map((_, index) =>
        index < sources.length ? { source: sources[index], mirror: false } : index === sources.length ? live : null
      );
      ctx.setTransform(PREVIEW_SCALE, 0, 0, PREVIEW_SCALE, 0, 0);
      paintFrame(ctx, frame, items, { labels: true });
      frameId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frameId);
  }, [frame, mirror, sources, videoRef]);

  const shoot = async () => {
    if (busy || composing || camera.status !== 'live') return;
    setBusy(true);
    let taken = filled;
    while (taken < frame.count) {
      for (let n = timer ? 3 : 0; n > 0; n -= 1) {
        setCount(n);
        await wait(1000);
        if (!mounted.current) return;
      }
      setCount(0);
      setFlash(true);
      setTimeout(() => mounted.current && setFlash(false), 280);
      taken = await onCapture([snapshot(videoRef.current, mirror)]);
      if (!mounted.current) return;
      // Dengan timer, foto berikutnya diambil otomatis seperti photo booth; tanpa timer,
      // tunggu tombol ditekan lagi.
      if (taken >= frame.count || !timer) break;
      setMessage(`Siap-siap, foto ke-${taken + 1}!`);
      await wait(1600);
      if (!mounted.current) return;
      setMessage('');
    }
    setBusy(false);
  };

  const iconButton =
    'flex h-12 min-w-[48px] items-center justify-center rounded-full bg-white/15 px-4 text-sm text-white backdrop-blur disabled:opacity-40';
  const overlay = message || (composing ? 'Memproses foto…' : '');

  return (
    <main className="fixed inset-0 flex flex-col bg-[#141210] text-white" style={{ fontFamily: UI_FONT }}>
      <video ref={videoRef} playsInline muted autoPlay className="pointer-events-none absolute left-0 top-0 h-px w-px opacity-0" />
      <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-[max(12px,env(safe-area-inset-top))]">
        <button type="button" className={iconButton} onClick={onBack} disabled={busy}>
          ‹ Kembali
        </button>
        {frame.count > 1 && (
          <p className="text-sm font-medium" aria-live="polite">
            Foto {Math.min(filled + 1, frame.count)} dari {frame.count}
          </p>
        )}
        <button type="button" className={iconButton} aria-pressed={timer} disabled={busy} onClick={() => setTimer((value) => !value)}>
          {timer ? 'Timer 3 detik' : 'Tanpa timer'}
        </button>
      </div>

      <div ref={areaRef} className="relative flex min-h-0 flex-1 items-center justify-center px-3">
        <div className="relative" style={{ width: size.width, height: size.height }}>
          <canvas
            ref={canvasRef}
            width={PHOTO.w * PREVIEW_SCALE}
            height={PHOTO.h * PREVIEW_SCALE}
            className="block h-full w-full rounded-sm shadow-2xl"
            role="img"
            aria-label="Pratinjau kamera dengan bingkai"
          />
          {count > 0 && (
            // Hitung mundur di atas kotak foto yang sedang diambil.
            <p
              aria-live="assertive"
              className={`absolute flex items-center justify-center font-bold leading-none text-white drop-shadow-[0_4px_24px_rgba(0,0,0,.6)] ${
                frame.count > 1 ? 'text-[18vmin]' : 'text-[28vmin]'
              }`}
              style={{ fontFamily: theme.names.family, ...slotBox(frame.holes[Math.min(filled, frame.count - 1)]) }}
            >
              {count}
            </p>
          )}
          {flash && <div className="absolute inset-0 bg-white" aria-hidden="true" />}
          {overlay && !flash && count === 0 && (
            <p role="status" className="absolute inset-x-0 bottom-4 mx-auto w-max max-w-[90%] rounded-full bg-black/70 px-4 py-2 text-sm">
              {overlay}
            </p>
          )}
          {camera.status !== 'live' && (
            <div className="absolute inset-0 flex items-center justify-center p-6">
              <p
                role={camera.status === 'error' ? 'alert' : 'status'}
                className="rounded-2xl bg-black/70 px-5 py-4 text-center text-sm leading-relaxed"
              >
                {camera.status === 'error' ? camera.error : 'Membuka kamera…'}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 items-center px-6 pb-[max(20px,env(safe-area-inset-bottom))] pt-4">
        <button type="button" className={`${iconButton} justify-self-start`} onClick={onGallery} disabled={busy || composing}>
          Galeri
        </button>
        <button
          type="button"
          onClick={shoot}
          disabled={busy || composing || camera.status !== 'live'}
          aria-label={frame.count > 1 ? `Ambil foto ke-${filled + 1}` : 'Ambil foto'}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-4 border-white transition active:scale-95 disabled:opacity-40"
        >
          <span className="block h-[60px] w-[60px] rounded-full" style={{ backgroundColor: theme.accent }} />
        </button>
        <button
          type="button"
          className={`${iconButton} justify-self-end`}
          onClick={() => setFacing((value) => (value === 'user' ? 'environment' : 'user'))}
          disabled={busy || camera.cameras < 2}
          aria-label="Ganti kamera depan/belakang"
        >
          Balik
        </button>
      </div>
    </main>
  );
}

function Result({ theme, shot, children }) {
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-md flex-col items-center gap-5 px-5 py-8 text-center">
      <img
        src={shot.url}
        alt="Foto booth kamu"
        className="max-h-[62dvh] w-auto max-w-full rounded-sm"
        style={{ boxShadow: `0 18px 50px ${theme.ink}40` }}
      />
      {children}
    </main>
  );
}

export default function BoothApp() {
  const content = useRemoteContent();
  const key = themeKeyOf(previewTheme || content?.tema);
  const theme = boothTheme(key);
  const [access, setAccess] = useState(DEMO ? 'open' : 'checking');
  const [frames, setFrames] = useState({});
  const [count, setCount] = useState(1);
  const [step, setStep] = useState('intro');
  const sourcesRef = useRef([]);
  const [sources, setSourcesState] = useState([]);
  const [composing, setComposing] = useState(false);
  const [shot, setShot] = useState(null);
  const [nama, setNama] = useState(readStoredName);
  const [upload, setUpload] = useState({ status: 'idle', id: '', error: '' });
  const [error, setError] = useState('');
  const galleryRef = useRef(null);
  const cameraInputRef = useRef(null);
  const shareable = canShareFiles();
  const frame = frames[count];

  useEffect(() => {
    document.title = 'Photo Booth';
  }, []);

  useEffect(() => {
    if (DEMO) return undefined;
    let cancelled = false;
    checkAccess(accessKey).then((result) => {
      if (!cancelled) setAccess(result.error ? 'error' : result.ok ? 'open' : 'locked');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!content) return undefined;
    let cancelled = false;
    Promise.all(PHOTO_COUNTS.map((value) => buildFrame(key, content, value))).then(
      (built) => !cancelled && setFrames(Object.fromEntries(PHOTO_COUNTS.map((value, index) => [value, built[index]]))),
      () => !cancelled && setError('Bingkai foto gagal disiapkan. Muat ulang halaman ini.')
    );
    return () => {
      cancelled = true;
    };
  }, [content, key]);

  // URL pratinjau foto dilepas saat foto diganti.
  useEffect(() => () => shot && URL.revokeObjectURL(shot.url), [shot]);

  const setSources = (list) => {
    sourcesRef.current = list;
    setSourcesState(list);
  };

  const couple = coupleOf(content);

  /** Menambah foto ke kotak berikutnya; bila semua kotak terisi, foto jadi dibuat. */
  const addSources = async (list) => {
    const next = [...sourcesRef.current, ...list].slice(0, count);
    setSources(next);
    if (next.length < count) return next.length;
    setComposing(true);
    try {
      const result = await renderPhoto(frame, next);
      const stamp = new Date().toISOString().slice(0, 19).replace(/\D/g, '');
      setShot({ ...result, url: URL.createObjectURL(result.blob), fileName: `${safeFileName('Foto-Booth', ...couple)}-${stamp}.jpg` });
      setUpload({ status: 'idle', id: '', error: '' });
      setStep('review');
    } catch {
      setError('Foto gagal dibuat. Coba lagi.');
      setSources([]);
      setStep('intro');
    }
    setComposing(false);
    return next.length;
  };

  const pickFiles = async (event) => {
    const files = [...(event.target.files || [])].slice(0, count - sourcesRef.current.length);
    event.target.value = '';
    if (!files.length || !frame) return;
    setError('');
    try {
      const images = [];
      for (const file of files) images.push(await readImage(file));
      await addSources(images);
    } catch {
      setError('Foto tidak bisa dibaca. Coba foto lain.');
    }
  };

  const send = async (id) => {
    setUpload({ status: 'saving', id, error: '' });
    try {
      await savePhoto(shot, { nama, id, kunci: accessKey, jumlah: count });
      setUpload({ status: 'ok', id, error: '' });
    } catch (failure) {
      setUpload({ status: 'error', id, error: failure.message });
    }
  };

  const accept = () => {
    setStep('done');
    send(newPhotoId());
  };

  const saveToPhone = async () => {
    const file = new File([shot.blob], shot.fileName, { type: 'image/jpeg' });
    try {
      await navigator.share({ files: [file], title: 'Foto Booth' });
    } catch (failure) {
      if (failure?.name !== 'AbortError') downloadBlob(shot.blob, shot.fileName);
    }
  };

  const restart = (toCamera) => {
    setSources([]);
    setShot(null);
    setError('');
    setUpload({ status: 'idle', id: '', error: '' });
    setStep(toCamera && cameraSupported() ? 'camera' : 'intro');
  };

  const openCamera = () => {
    storeName(nama.trim());
    setError('');
    if (cameraSupported()) setStep('camera');
    // Tanpa HTTPS kamera langsung tidak tersedia: pakai kamera bawaan HP.
    else cameraInputRef.current?.click();
  };

  if (access !== 'open') {
    return (
      <div className="min-h-[100dvh]" style={{ backgroundColor: theme.paper, color: theme.ink, fontFamily: UI_FONT }}>
        <Gate theme={theme} content={content} status={access} />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh]" style={{ backgroundColor: theme.paper, color: theme.ink, fontFamily: UI_FONT }}>
      <input ref={galleryRef} type="file" accept="image/*" multiple={count > 1} className="hidden" onChange={pickFiles} />
      <input ref={cameraInputRef} type="file" accept="image/*" capture="user" className="hidden" onChange={pickFiles} />

      {!content && <p className="p-10 text-center text-sm opacity-70">Memuat…</p>}

      {content && step === 'intro' && (
        <Intro
          theme={theme}
          content={content}
          frames={frames}
          count={count}
          setCount={setCount}
          filled={sources.length}
          nama={nama}
          setNama={setNama}
          error={error}
          onCamera={openCamera}
          onGallery={() => {
            storeName(nama.trim());
            galleryRef.current?.click();
          }}
          onReset={() => restart(false)}
        />
      )}

      {content && step === 'camera' && frame && (
        <Camera
          theme={theme}
          frame={frame}
          sources={sources}
          busy={composing}
          onCapture={addSources}
          onBack={() => restart(false)}
          onGallery={() => galleryRef.current?.click()}
        />
      )}

      {step === 'review' && shot && (
        <Result theme={theme} shot={shot}>
          <p className="text-sm" style={{ color: theme.muted }}>
            Suka hasilnya? Pakai foto ini untuk disimpan dan dikirim ke album mempelai.
          </p>
          <div className="grid w-full grid-cols-2 gap-3">
            <Button theme={theme} variant="outline" onClick={() => restart(true)}>
              Ulangi
            </Button>
            <Button theme={theme} onClick={accept}>
              Pakai Foto Ini
            </Button>
          </div>
        </Result>
      )}

      {step === 'done' && shot && (
        <Result theme={theme} shot={shot}>
          <p
            role={upload.status === 'error' ? 'alert' : 'status'}
            className="text-sm leading-relaxed"
            style={{ color: upload.status === 'error' ? '#8A2A20' : theme.muted }}
          >
            {upload.status === 'saving' && 'Mengirim ke album mempelai…'}
            {upload.status === 'ok' && 'Terkirim ke album mempelai. Terima kasih sudah berfoto!'}
            {upload.status === 'error' && upload.error}
          </p>
          {upload.status === 'error' && (
            <Button theme={theme} variant="outline" className="w-full" onClick={() => send(upload.id)}>
              Kirim Lagi ke Album
            </Button>
          )}
          <div className="flex w-full flex-col gap-3">
            {shareable && (
              <Button theme={theme} onClick={saveToPhone}>
                Simpan ke Galeri HP
              </Button>
            )}
            <Button
              theme={theme}
              variant={shareable ? 'outline' : 'primary'}
              onClick={() => downloadBlob(shot.blob, shot.fileName)}
            >
              Unduh Foto
            </Button>
            <Button theme={theme} variant="outline" onClick={() => restart(true)}>
              Foto Lagi
            </Button>
          </div>
        </Result>
      )}
    </div>
  );
}
