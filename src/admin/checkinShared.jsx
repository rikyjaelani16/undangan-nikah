import { displayName } from '../lib/guest';
import { useState } from 'react';
import api from '../lib/backend';
import { CategoryChip, useToast } from '../ui';
import { RSVP_LABEL } from './Guests';

export function beep(ok = true) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = beep.ctx || (beep.ctx = new Ctx());
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = ok ? 1046 : 220;
    g.gain.setValueAtTime(0.15, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (ok ? 0.25 : 0.5));
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.5);
    navigator.vibrate?.(ok ? 80 : [80, 60, 80]);
  } catch {
    /* tanpa suara */
  }
}

export function CheckinResult({ result, onChanged }) {
  const toast = useToast();
  const [pax, setPax] = useState(result.guest?.checked_in_pax || 1);
  if (result.status === 'not_found')
    return (
      <div className="animate-zoomIn rounded-xl bg-red-900/50 p-5 text-center ring-1 ring-red-500/50">
        <p className="text-3xl">✕</p>
        <p className="mt-1 text-lg font-bold">QR tidak dikenali</p>
        <p className="text-sm text-red-100/80">Kode “{result.code}” tidak ada di daftar tamu. Cari manual atau daftarkan sebagai tamu tambahan.</p>
      </div>
    );
  const g = result.guest;
  const already = result.status === 'already';
  const color = already ? 'bg-yellow-900/40 ring-yellow-500/50' : 'bg-green-900/40 ring-green-500/50';
  const updatePax = async (v) => {
    const n = Math.max(1, v);
    setPax(n);
    await api.setCheckinPax(g.id, n);
    onChanged?.();
  };
  return (
    <div className={`animate-zoomIn rounded-xl p-5 ring-1 ${color}`}>
      <p className="text-xs font-bold uppercase tracking-widest">
        {already ? '⚠ Sudah check-in sebelumnya' : result.status === 'reshown' ? '↻ Ditampilkan lagi di TV' : '✓ Check-in berhasil'}
      </p>
      <p className="mt-2 text-2xl font-extrabold leading-7">
        {displayName(g)}
      </p>
      {g.organization && <p className="text-sm text-white/80">Dari {g.organization}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <CategoryChip category={g.category} />
        <span className={`chip ${RSVP_LABEL[g.rsvp_status]?.[1] || ''}`}>RSVP: {RSVP_LABEL[g.rsvp_status]?.[0]}</span>
        {g.notes && <span className="chip bg-white/10">{g.notes}</span>}
      </div>
      {!already && (
        <div className="mt-4 flex items-center gap-3">
          <span className="text-sm text-white/70">Jumlah orang datang:</span>
          <button className="btn-ghost h-9 w-9 p-0" onClick={() => updatePax(pax - 1)}>
            −
          </button>
          <span className="w-6 text-center text-xl font-bold">{pax}</span>
          <button className="btn-ghost h-9 w-9 p-0" onClick={() => updatePax(pax + 1)}>
            +
          </button>
          {pax > (g.max_pax || 1) && <span className="text-xs text-yellow-300">melebihi kuota ({g.max_pax})</span>}
        </div>
      )}
      {already && (
        <div className="mt-4 flex flex-wrap gap-2">
          <p className="w-full text-xs text-white/70">
            Check-in pada {new Date(g.checked_in_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} ({g.checked_in_pax} orang).
          </p>
          <button
            className="btn-light btn-sm"
            onClick={async () => {
              await api.checkIn(g.code, { pax: g.checked_in_pax, force: true });
              toast('Ditampilkan lagi di TV');
              onChanged?.();
            }}
          >
            Tampilkan lagi di TV
          </button>
        </div>
      )}
    </div>
  );
}
