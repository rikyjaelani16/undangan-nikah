import { useCallback, useEffect, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';
import { extractCode } from '../../lib/guestCode';
import adminClient from '../adminClient';
import { explainError } from '../errors';
import { Card, Notice } from '../ui';

// QR yang sama tidak diproses lagi selama masih terlihat kamera / belum lewat 5 detik.
const REPEAT_MS = 5000;
const RECENT_MAX = 10;
const STATS_POLL_MS = 30000;

const INSECURE =
  'Kamera hanya bisa dipakai bila halaman dibuka lewat HTTPS (misalnya alamat Vercel) atau localhost. Gunakan input kode manual di bawah.';

const CAMERA_ERRORS = {
  NotAllowedError:
    'Izin kamera ditolak. Izinkan akses kamera untuk situs ini di pengaturan browser, lalu tekan "Mulai scan" lagi.',
  SecurityError: INSECURE,
  NotFoundError: 'Kamera tidak ditemukan di perangkat ini. Gunakan input kode manual di bawah.',
  OverconstrainedError: 'Kamera tidak ditemukan di perangkat ini. Gunakan input kode manual di bawah.',
  NotReadableError: 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi tersebut, lalu coba lagi.',
  AbortError: 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi tersebut, lalu coba lagi.',
};

/** qr-scanner menyamakan semua kegagalan menjadi "Camera not found.", jadi penyebabnya dicari ulang. */
async function explainCameraError(error) {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) return INSECURE;
  if (CAMERA_ERRORS[error?.name]) return CAMERA_ERRORS[error.name];
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    stream.getTracks().forEach((track) => track.stop());
    return 'Kamera tidak bisa dibuka. Coba pilih kamera lain atau muat ulang halaman.';
  } catch (probe) {
    return CAMERA_ERRORS[probe?.name] || `Kamera tidak bisa dibuka (${probe?.message || error}).`;
  }
}

// ---------- Suara & getar ----------

let audioContext = null;

/** Browser hanya mengizinkan suara setelah ada sentuhan/klik, jadi dipanggil dari tombol. */
function unlockAudio() {
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    audioContext ??= new Context();
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  } catch {
    return null;
  }
}

const TONES = {
  ok: { notes: [880, 1318.5], type: 'sine', volume: 0.25, length: 0.12, vibrate: 90 },
  ulang: { notes: [392, 392, 392], type: 'square', volume: 0.08, length: 0.16, vibrate: [220, 90, 220, 90, 220] },
  gagal: { notes: [220, 165], type: 'sawtooth', volume: 0.1, length: 0.3, vibrate: [400, 120, 400] },
};

function feedback(kind) {
  const tone = TONES[kind];
  try {
    navigator.vibrate?.(tone.vibrate);
  } catch {
    // Getar tidak didukung.
  }
  const context = unlockAudio();
  if (!context) return;
  tone.notes.forEach((frequency, index) => {
    const start = context.currentTime + index * (tone.length + 0.05);
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = tone.type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(tone.volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.length);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + tone.length + 0.02);
  });
}

const feedbackKind = (status) => (status === 'ok' ? 'ok' : status === 'ulang' ? 'ulang' : 'gagal');

// ---------- Format ----------

const timeFormat = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' });
const dayFormat = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' });

function formatWhen(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return '';
  const time = `pukul ${timeFormat.format(date)}`;
  return date.toDateString() === new Date().toDateString() ? time : `${dayFormat.format(date)}, ${time}`;
}

const safeColor = (value) => (/^#[0-9a-f]{6}$/i.test(value ?? '') ? value : '#8B6F47');

/** Warna teks yang terbaca di atas warna kategori. */
function textOn(hex) {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.62 ? '#2B2A25' : '#FFFFFF';
}

// ---------- Tampilan ----------

/** true selama panel terlihat: tab admin aktif (bukan `hidden`) dan tab browser tidak disembunyikan. */
function useShown(ref) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const update = () =>
      setShown(document.visibilityState === 'visible' && element.getClientRects().length > 0);
    // Saat induknya diberi `hidden`, ukuran elemen menjadi 0 dan observer terpanggil.
    const observer = new ResizeObserver(update);
    observer.observe(element);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [ref]);

  return shown;
}

function Camera({ active, onScan, onError }) {
  const videoRef = useRef(null);
  const onScanRef = useRef(onScan);
  const onErrorRef = useRef(onError);
  const [cameras, setCameras] = useState([]);
  const [cameraId, setCameraId] = useState('environment');
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    onScanRef.current = onScan;
    onErrorRef.current = onError;
  });

  useEffect(() => {
    if (!active) return undefined;
    let cancelled = false;
    const scanner = new QrScanner(videoRef.current, (result) => onScanRef.current(result.data), {
      returnDetailedScanResult: true,
      highlightScanRegion: true,
      highlightCodeOutline: true,
      maxScansPerSecond: 10,
      preferredCamera: cameraId,
      // Area baca 80% bagian tengah, agar QR di layar HP yang didekatkan tetap terbaca.
      calculateScanRegion: (video) => {
        const size = Math.round(Math.min(video.videoWidth, video.videoHeight) * 0.8);
        return {
          x: Math.round((video.videoWidth - size) / 2),
          y: Math.round((video.videoHeight - size) / 2),
          width: size,
          height: size,
          downScaledWidth: 600,
          downScaledHeight: 600,
        };
      },
    });

    setStarting(true);
    scanner
      .start()
      .then(() => {
        if (cancelled) return;
        setStarting(false);
        QrScanner.listCameras(true)
          .then((list) => !cancelled && setCameras(list))
          .catch(() => {});
      })
      .catch(async (error) => {
        if (cancelled) return;
        setStarting(false);
        const message = await explainCameraError(error);
        if (!cancelled) onErrorRef.current(message);
      });

    return () => {
      cancelled = true;
      setStarting(false);
      // pause(true) langsung mematikan lampu kamera; destroy tidak menghapus bingkai scan.
      scanner.pause(true);
      scanner.destroy();
      scanner.$overlay?.remove();
    };
  }, [active, cameraId]);

  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-md bg-ink">
        {/* Pembungkus ini hanya berisi video: qr-scanner menyisipkan bingkai scan di sini. */}
        <div className="relative">
          <video
            ref={videoRef}
            muted
            playsInline
            className="block aspect-[4/3] max-h-[55vh] w-full object-cover md:aspect-square"
          />
        </div>
        {(!active || starting) && (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-paper/80">
            {starting ? 'Menyalakan kamera…' : 'Kamera mati'}
          </div>
        )}
      </div>
      {cameras.length > 1 && (
        <label className="block">
          <span className="sr-only">Pilih kamera</span>
          <select
            className="admin-input"
            value={cameraId}
            onChange={(event) => setCameraId(event.target.value)}
          >
            <option value="environment">Kamera belakang (otomatis)</option>
            <option value="user">Kamera depan (otomatis)</option>
            {cameras.map((camera, index) => (
              <option key={camera.id} value={camera.id}>
                {camera.label || `Kamera ${index + 1}`}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}

function CategoryBanner({ kategori }) {
  if (!kategori) {
    return (
      <p className="rounded-md border-2 border-dashed border-muted/50 px-4 py-3 text-center font-display text-4xl font-medium leading-none text-muted">
        Tanpa kategori
      </p>
    );
  }
  const color = safeColor(kategori.warna);
  return (
    <p
      className="break-words rounded-md px-4 py-4 text-center font-display text-5xl font-medium uppercase leading-none tracking-wide sm:text-6xl"
      style={{ backgroundColor: color, color: textOn(color) }}
    >
      {kategori.nama}
    </p>
  );
}

function Guest({ tamu }) {
  return (
    <div className="break-words">
      <p className="font-display text-3xl font-medium leading-tight text-ink">{tamu.nama}</p>
      {tamu.instansi && <p className="mt-1 text-base text-muted">Dari {tamu.instansi}</p>}
      <p className="mt-1 font-mono text-xs tracking-widest text-muted">{tamu.kode}</p>
    </div>
  );
}

const souvenirOf = (kategori) => kategori?.souvenir?.trim() || '';

function ScanResult({ result }) {
  if (!result) {
    return (
      <div className="flex min-h-[220px] items-center justify-center border-2 border-dashed border-line p-6 text-center text-sm text-muted">
        Hasil scan tampil di sini: kategori tamu dan souvenir yang harus diberikan.
      </div>
    );
  }

  const { status, tamu, kategori } = result;
  const souvenir = souvenirOf(kategori);

  if (status === 'ok') {
    return (
      <div className="scan-pop space-y-4 border-4 border-emerald-600 bg-emerald-50 p-4 sm:p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-emerald-800">
          Check-in berhasil · {formatWhen(tamu.checkin_at)}
        </p>
        <CategoryBanner kategori={kategori} />
        <p className="text-center text-2xl font-semibold leading-snug text-ink sm:text-3xl">
          {souvenir ? (
            <>
              Berikan: <span className="text-emerald-800">{souvenir}</span>
            </>
          ) : (
            <span className="block text-lg font-medium text-muted">
              {kategori
                ? 'Souvenir untuk kategori ini belum diisi. Tanyakan panitia.'
                : 'Tamu belum diberi kategori. Tanyakan panitia souvenir yang diberikan.'}
            </span>
          )}
        </p>
        <div className="border-t border-emerald-600/30 pt-3">
          <Guest tamu={tamu} />
        </div>
        {!result.tv && <p className="text-xs text-muted">Tidak ditampilkan di layar TV.</p>}
      </div>
    );
  }

  if (status === 'ulang') {
    return (
      <div className="scan-pop border-4 border-red-700 bg-amber-50">
        <div className="bg-red-700 px-4 py-4 text-center text-white">
          <p className="text-3xl font-bold uppercase leading-none tracking-wide sm:text-4xl">Sudah check-in</p>
          <p className="mt-2 text-lg font-medium">
            {formatWhen(tamu.checkin_at)} · souvenir sudah diberikan
          </p>
        </div>
        <div className="space-y-4 p-4 sm:p-5">
          <p className="text-center text-xl font-semibold text-red-800">Jangan berikan souvenir lagi.</p>
          <CategoryBanner kategori={kategori} />
          {souvenir && (
            <p className="text-center text-base text-muted">
              Souvenir kategori ini: <span className="line-through">{souvenir}</span>
            </p>
          )}
          <div className="border-t border-red-700/30 pt-3">
            <Guest tamu={tamu} />
          </div>
          {/* Database hanya mencatat check-in pertama ke log TV, jadi scan ulang tidak muncul lagi. */}
          <p className="text-xs text-muted">Tidak ditampilkan ulang di layar TV.</p>
        </div>
      </div>
    );
  }

  const detail = {
    tidak_ditemukan: `Kode ${result.code} tidak ada di daftar tamu. Cari nama tamu di tab Tamu.`,
    bukan_undangan: 'Ini bukan QR undangan. Minta tamu menunjukkan QR dari undangannya.',
    error: `${result.message} Coba scan lagi.`,
  }[status] ?? 'Respons tidak dikenal dari database.';

  return (
    <div className="scan-pop border-4 border-red-700 bg-red-50 p-5 text-center">
      <p className="text-3xl font-bold uppercase leading-none tracking-wide text-red-800 sm:text-4xl">
        {status === 'error' ? 'Gagal memeriksa' : 'QR tidak dikenal'}
      </p>
      <p className="mt-3 text-base text-red-900">{detail}</p>
    </div>
  );
}

const RECENT_TAGS = {
  ok: { label: 'Baru', className: 'bg-emerald-700 text-white' },
  ulang: { label: 'Ulang', className: 'bg-red-700 text-white' },
  tidak_ditemukan: { label: 'Tidak dikenal', className: 'border border-red-700 text-red-800' },
  bukan_undangan: { label: 'Bukan undangan', className: 'border border-red-700 text-red-800' },
  error: { label: 'Gagal', className: 'border border-red-700 text-red-800' },
};

function RecentList({ items }) {
  if (items.length === 0) return <p className="text-sm text-muted">Belum ada scan di sesi ini.</p>;
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((item) => {
        const tag = RECENT_TAGS[item.status] ?? RECENT_TAGS.error;
        return (
          <li key={item.id} className="flex items-center gap-3 py-2 text-sm">
            <span className="w-12 shrink-0 text-xs tabular-nums text-muted">
              {timeFormat.format(item.scannedAt)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-ink">{item.tamu?.nama ?? item.code ?? 'QR lain'}</span>
              {item.tamu && (
                <span className="flex items-center gap-1.5 text-xs text-muted">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.kategori ? safeColor(item.kategori.warna) : '#D9CFBE' }}
                  />
                  {item.kategori?.nama ?? 'Tanpa kategori'}
                </span>
              )}
            </span>
            <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs ${tag.className}`}>{tag.label}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function ScanPanel() {
  const rootRef = useRef(null);
  const shown = useShown(rootRef);
  const [running, setRunning] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [showOnTv, setShowOnTv] = useState(true);
  const [manual, setManual] = useState('');
  const [manualError, setManualError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [recent, setRecent] = useState([]);
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState('');
  const busyRef = useRef(false);
  const lastRef = useRef({ text: '', at: 0 });
  const seqRef = useRef(0);
  const manualRef = useRef(null);
  const active = running && shown;

  const loadStats = useCallback(async () => {
    const count = () => adminClient.from('nikah_tamu').select('id', { count: 'exact', head: true });
    const [all, arrived] = await Promise.all([count(), count().not('checkin_at', 'is', null)]);
    const error = all.error || arrived.error;
    if (error) {
      setStatsError(explainError(error));
      return;
    }
    setStatsError('');
    setStats({ total: all.count ?? 0, arrived: arrived.count ?? 0 });
  }, []);

  // Angka diperbarui saat panel dibuka dan berkala, karena penerima tamu lain juga ikut scan.
  useEffect(() => {
    if (!shown) return undefined;
    loadStats();
    const timer = setInterval(loadStats, STATS_POLL_MS);
    return () => clearInterval(timer);
  }, [shown, loadStats]);

  // Layar HP tidak mati selama kamera menyala.
  useEffect(() => {
    if (!active || !navigator.wakeLock) return undefined;
    let lock = null;
    let released = false;
    navigator.wakeLock
      .request('screen')
      .then((value) => {
        if (released) value.release().catch(() => {});
        else lock = value;
      })
      .catch(() => {});
    return () => {
      released = true;
      lock?.release().catch(() => {});
    };
  }, [active]);

  const record = useCallback((entry) => {
    const item = { ...entry, id: ++seqRef.current, scannedAt: new Date() };
    setResult(item);
    setRecent((list) => [item, ...list].slice(0, RECENT_MAX));
    feedback(feedbackKind(item.status));
    // Setelah gagal, QR yang sama boleh langsung dicoba lagi.
    if (item.status === 'error') lastRef.current = { text: '', at: 0 };
  }, []);

  const checkIn = useCallback(
    async (code) => {
      if (busyRef.current) return false;
      busyRef.current = true;
      setBusy(true);
      try {
        const { data, error } = await adminClient.rpc('nikah_checkin', {
          p_kode: code,
          p_tampilkan: showOnTv,
        });
        if (error) record({ status: 'error', message: explainError(error), code });
        else record({ ...data, code, tv: showOnTv });
        if (!error) loadStats();
      } catch (error) {
        record({ status: 'error', message: explainError(error), code });
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
      return true;
    },
    [showOnTv, record, loadStats]
  );

  const handleScan = useCallback(
    (text) => {
      if (busyRef.current) return;
      const now = Date.now();
      const last = lastRef.current;
      const repeat = text === last.text && now - last.at < REPEAT_MS;
      // Waktu diperbarui tiap kali terlihat: QR yang terus di depan kamera tidak dihitung ulang.
      lastRef.current = { text, at: now };
      if (repeat) return;
      const code = extractCode(text);
      if (code) checkIn(code);
      else record({ status: 'bukan_undangan' });
    },
    [checkIn, record]
  );

  const start = () => {
    unlockAudio();
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(INSECURE);
      return;
    }
    setCameraError('');
    setRunning(true);
  };

  const cameraFailed = useCallback((message) => {
    setCameraError(message);
    setRunning(false);
  }, []);

  const submitManual = async (event) => {
    event.preventDefault();
    unlockAudio();
    const code = extractCode(manual);
    if (!code) {
      setManualError('Kode berisi 8 huruf/angka (tanpa 0, O, 1, I, L), atau tempel link undangan tamu.');
      return;
    }
    setManualError('');
    lastRef.current = { text: '', at: 0 };
    if (await checkIn(code)) {
      setManual('');
      manualRef.current?.focus();
    }
  };

  return (
    <div ref={rootRef}>
      {/* Animasi kecil agar hasil baru terlihat berganti walau isinya mirip. */}
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .scan-pop { animation: scan-pop 260ms cubic-bezier(.2,.9,.3,1.2); }
          @keyframes scan-pop { from { transform: scale(.96); opacity: .4; } to { transform: none; opacity: 1; } }
        }
      `}</style>
      <Card
        title="Scan QR"
        description="Scan QR undangan di meja penerima tamu. Kategori menentukan souvenir yang diberikan."
        actions={
          <a href="/tv" target="_blank" rel="noreferrer" className="btn-outline">
            Buka layar TV
          </a>
        }
      >
        <div className="space-y-5">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border border-line bg-sand/60 px-4 py-3">
            <span className="text-sm text-muted">Sudah datang</span>
            <span className="font-display text-3xl font-medium lining-nums leading-none text-olive">
              {stats ? stats.arrived : '–'}
              <span className="text-xl text-muted"> / {stats ? stats.total : '–'} tamu</span>
            </span>
          </div>
          <Notice tone="error">{statsError}</Notice>

          <div className="grid gap-5 md:grid-cols-2 md:items-start">
            <div className="space-y-3">
              <Camera active={active} onScan={handleScan} onError={cameraFailed} />
              <div className="flex flex-wrap items-center gap-3">
                {running ? (
                  <button type="button" className="btn-outline" onClick={() => setRunning(false)}>
                    Hentikan scan
                  </button>
                ) : (
                  <button type="button" className="btn" onClick={start}>
                    Mulai scan
                  </button>
                )}
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-olive"
                    checked={showOnTv}
                    onChange={(event) => setShowOnTv(event.target.checked)}
                  />
                  Tampilkan di layar TV
                </label>
              </div>
              <Notice tone="error">{cameraError}</Notice>
            </div>

            <div aria-live="assertive" className="space-y-2">
              {busy && <p className="text-sm text-muted">Memeriksa…</p>}
              <ScanResult key={result?.id ?? 0} result={result} />
            </div>

            <form onSubmit={submitManual} className="space-y-2">
              <label htmlFor="scan-manual" className="block text-sm text-ink">
                Input manual (QR tidak terbaca)
              </label>
              <div className="flex gap-2">
                <input
                  id="scan-manual"
                  ref={manualRef}
                  value={manual}
                  onChange={(event) => {
                    const value = event.target.value;
                    // Link ditempel apa adanya; kode diketik dijadikan huruf besar.
                    setManual(/[/:?=]/.test(value) ? value : value.toUpperCase());
                    setManualError('');
                  }}
                  placeholder="Kode 8 huruf atau link undangan"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  className="admin-input font-mono tracking-widest"
                />
                <button type="submit" className="btn shrink-0" disabled={busy || !manual.trim()}>
                  Cek
                </button>
              </div>
              <Notice tone="error">{manualError}</Notice>
            </form>

            <div className="space-y-2">
              <h3 className="text-sm text-ink">Scan terakhir (perangkat ini)</h3>
              <RecentList items={recent} />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
