import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';
import api from '../lib/backend';
import { extractCode } from '../lib/code';
import { CategoryChip, Modal, useToast } from '../ui';
import { CheckinResult, beep } from './checkinShared';

function Camera({ onCode, paused }) {
  const videoRef = useRef(null);
  const scannerRef = useRef(null);
  const lastRef = useRef({ code: '', at: 0 });
  const onCodeRef = useRef(onCode);
  const [error, setError] = useState('');
  const [cams, setCams] = useState([]);
  const [camId, setCamId] = useState('environment');
  onCodeRef.current = onCode;

  useEffect(() => {
    const scanner = new QrScanner(
      videoRef.current,
      (res) => {
        const code = extractCode(res.data);
        const now = Date.now();
        if (!code || (code === lastRef.current.code && now - lastRef.current.at < 5000)) return;
        lastRef.current = { code, at: now };
        onCodeRef.current(code);
      },
      {
        returnDetailedScanResult: true,
        highlightScanRegion: true,
        highlightCodeOutline: true,
        maxScansPerSecond: 8,
        preferredCamera: 'environment',
        // area scan = 85% bagian tengah video, agar QR besar/dekat tetap terbaca
        calculateScanRegion: (v) => {
          const size = Math.round(Math.min(v.videoWidth, v.videoHeight) * 0.85);
          return { x: Math.round((v.videoWidth - size) / 2), y: Math.round((v.videoHeight - size) / 2), width: size, height: size, downScaledWidth: 600, downScaledHeight: 600 };
        },
      }
    );
    scannerRef.current = scanner;
    scanner
      .start()
      .then(() => QrScanner.listCameras(true).then(setCams))
      .catch((e) =>
        setError(
          `${e?.message || e}. Pastikan izin kamera diberikan dan situs dibuka lewat HTTPS (atau localhost).`
        )
      );
    return () => scanner.destroy();
  }, []);

  useEffect(() => {
    const s = scannerRef.current;
    if (!s) return;
    if (paused) s.pause();
    else s.start().catch(() => {});
  }, [paused]);

  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-xl bg-neutral-900">
        <video ref={videoRef} className="aspect-square w-full object-cover" muted playsInline />
        {paused && <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm">Kamera dijeda</div>}
      </div>
      {error && <p className="rounded-md bg-red-900/50 p-2 text-xs">{error}</p>}
      {cams.length > 1 && (
        <select
          className="input text-xs"
          value={camId}
          onChange={(e) => {
            setCamId(e.target.value);
            scannerRef.current?.setCamera(e.target.value);
          }}
        >
          <option value="environment">Kamera belakang</option>
          {cams.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

export default function Scanner() {
  const toast = useToast();
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false);
  const [guests, setGuests] = useState([]);
  const [cats, setCats] = useState([]);
  const [q, setQ] = useState('');
  const [walkIn, setWalkIn] = useState(false);
  const [wi, setWi] = useState({ name: '', category_id: '', pax: 1 });

  const loadGuests = useCallback(() => {
    api.listGuests().then(setGuests);
    api.listCategories().then(setCats);
  }, []);
  useEffect(() => {
    loadGuests();
  }, [loadGuests]);

  const doCheckIn = useCallback(
    async (code, opts) => {
      setBusy(true);
      try {
        const res = await api.checkIn(code, opts);
        setResult({ ...res, code });
        beep(res.status === 'ok' || res.status === 'reshown');
        loadGuests();
      } catch (e) {
        toast(e.message, 'error');
        beep(false);
      } finally {
        setBusy(false);
      }
    },
    [loadGuests, toast]
  );

  const catById = useMemo(() => Object.fromEntries(cats.map((c) => [c.id, c])), [cats]);
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    return guests.filter((g) => `${g.name} ${g.organization || ''} ${g.code} ${g.phone || ''}`.toLowerCase().includes(s)).slice(0, 8);
  }, [q, guests]);
  const checkedCount = guests.filter((g) => g.checked_in_at).length;

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Check-in tamu</h1>
          <p className="text-sm text-muted">
            Arahkan kamera ke QR undangan. Nama tamu langsung muncul di layar TV. {checkedCount}/{guests.length} sudah hadir.
          </p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost btn-sm" onClick={() => setPaused(!paused)}>
            {paused ? '▶ Lanjut scan' : '⏸ Jeda kamera'}
          </button>
          <a href="/tv" target="_blank" className="btn-ghost btn-sm">
            📺 TV
          </a>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Camera onCode={(c) => doCheckIn(c)} paused={paused} />
        <div className="space-y-4">
          {busy && <p className="text-sm text-muted">Memproses…</p>}
          {result ? (
            <CheckinResult key={`${result.code}-${result.guest?.checked_in_at}-${result.status}`} result={result} onChanged={loadGuests} />
          ) : (
            <div className="rounded-xl border border-dashed border-white/15 p-6 text-center text-sm text-muted">Hasil scan akan tampil di sini.</div>
          )}

          <div className="card space-y-2">
            <p className="font-semibold">Tamu lupa bawa QR?</p>
            <input className="input" placeholder="Cari nama / kode / nomor…" value={q} onChange={(e) => setQ(e.target.value)} />
            <ul className="divide-y divide-white/5">
              {matches.map((g) => (
                <li key={g.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <div className="min-w-0">
                    <p className="truncate">{g.name}</p>
                    <CategoryChip category={catById[g.category_id]} />
                  </div>
                  {g.checked_in_at ? (
                    <span className="text-xs text-green-400">✓ hadir</span>
                  ) : (
                    <button
                      className="btn-primary btn-sm"
                      onClick={() => {
                        doCheckIn(g.code);
                        setQ('');
                      }}
                    >
                      Check-in
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <button className="text-xs text-muted underline" onClick={() => setWalkIn(true)}>
              + Tamu tidak terdaftar (walk-in)
            </button>
          </div>
        </div>
      </div>

      <Modal open={walkIn} onClose={() => setWalkIn(false)} title="Tamu tambahan (walk-in)">
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const g = await api.upsertGuest({ name: wi.name, category_id: wi.category_id || null, max_pax: Number(wi.pax) || 1, notes: 'walk-in' });
            setWalkIn(false);
            setWi({ name: '', category_id: '', pax: 1 });
            doCheckIn(g.code, { pax: wi.pax });
          }}
        >
          <input className="input" placeholder="Nama tamu" required value={wi.name} onChange={(e) => setWi({ ...wi, name: e.target.value })} />
          <select className="input" value={wi.category_id} onChange={(e) => setWi({ ...wi, category_id: e.target.value })}>
            <option value="">Tanpa kategori</option>
            {cats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input className="input" type="number" min={1} value={wi.pax} onChange={(e) => setWi({ ...wi, pax: e.target.value })} />
          <button className="btn-primary w-full">Daftarkan & check-in</button>
        </form>
      </Modal>
    </div>
  );
}
