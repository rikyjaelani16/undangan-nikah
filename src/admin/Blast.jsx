import { displayName, greetingFor } from '../lib/guest';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import api from '../lib/backend';
import { inviteUrl } from '../lib/code';
import { mergeContent } from '../lib/defaultContent';
import { normalizePhone, waLink } from '../lib/phone';
import { TEMPLATE_VARS, countVariants, pickTemplate, renderTemplate } from '../lib/template';
import { DEFAULT_WA_SETTINGS, blockReason, formatDuration, nextDelay } from '../lib/throttle';
import { CategoryChip, Spinner, useToast } from '../ui';
import { formatDateTime } from '../hooks';

const TIPS = [
  ['🖐️', 'Mode manual paling aman', 'Aplikasi hanya menyiapkan pesan & membuka WhatsApp. Anda sendiri yang menekan kirim, jadi tidak terdeteksi sebagai bot.'],
  ['⏱️', 'Jeda acak + istirahat', 'Ada jeda acak antar pesan dan istirahat panjang tiap beberapa pesan, sehingga pola pengiriman terlihat seperti manusia.'],
  ['📉', 'Batas harian', 'Nomor baru/jarang dipakai: mulai 20–30 pesan/hari. Nomor lama & aktif: 50–80/hari. Sebar pengiriman dalam beberapa hari.'],
  ['🔀', 'Isi pesan selalu berbeda', 'Template berganti acak + kata variasi {Halo|Hai} + nama personal, jadi tidak ada dua pesan yang identik.'],
  ['💬', 'Mulai dari kontak dekat', 'Kirim dulu ke keluarga & teman yang menyimpan nomor Anda. Balasan mereka menaikkan reputasi nomor. Ajak tamu membalas pesan.'],
  ['🌙', 'Hindari jam malam', 'Kirim di jam wajar. Jangan kirim ulang ke nomor yang gagal/tidak aktif, dan hentikan bila banyak yang tidak merespons.'],
];

function useNow(ms = 500) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

function NumberField({ label, value, onChange, min = 0, suffix }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex items-center gap-2">
        <input className="input" type="number" min={min} value={value} onChange={(e) => onChange(Number(e.target.value))} />
        {suffix && <span className="shrink-0 text-xs text-muted">{suffix}</span>}
      </div>
    </div>
  );
}

function SettingsTab({ s, setS, onSave }) {
  const set = (k) => (v) => setS({ ...s, [k]: v });
  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <p className="font-semibold">Mode pengiriman</p>
        <div className="grid gap-2 md:grid-cols-2">
          {[
            ['manual', '🖐️ Manual dibantu (disarankan)', 'Buka wa.me satu per satu, Anda tekan kirim sendiri. Paling aman dari blokir. Bisa dari HP maupun laptop.'],
            ['gateway', '🤖 Otomatis via gateway (Fonnte)', 'Dikirim otomatis dengan jeda acak selama tab ini terbuka. Perlu akun Fonnte + Edge Function. WA tidak resmi: tetap ada risiko, pakai nomor cadangan.'],
          ].map(([k, t, d]) => (
            <button key={k} onClick={() => set('mode')(k)} className={`rounded-lg border p-3 text-left ${s.mode === k ? 'border-brand bg-brand/10' : 'border-white/10'}`}>
              <p className="text-sm font-semibold">{t}</p>
              <p className="mt-1 text-xs text-muted">{d}</p>
            </button>
          ))}
        </div>
        {s.mode === 'manual' && (
          <div>
            <label className="label">Buka WhatsApp lewat</label>
            <select className="input" value={s.link_kind} onChange={(e) => set('link_kind')(e.target.value)}>
              <option value="wa.me">wa.me (otomatis pilih aplikasi/web)</option>
              <option value="web">WhatsApp Web (laptop)</option>
              <option value="app">Aplikasi WhatsApp Desktop / HP</option>
            </select>
          </div>
        )}
        {s.mode === 'gateway' && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!s.typing} onChange={(e) => set('typing')(e.target.checked)} />
            Tampilkan status &quot;sedang mengetik…&quot; sebelum pesan terkirim
          </label>
        )}
      </div>
      <div className="card grid grid-cols-2 gap-3 md:grid-cols-3">
        <NumberField label="Jeda minimal" value={s.min_delay} onChange={set('min_delay')} suffix="detik" min={5} />
        <NumberField label="Jeda maksimal" value={s.max_delay} onChange={set('max_delay')} suffix="detik" min={5} />
        <NumberField label="Pesan per batch" value={s.batch_size} onChange={set('batch_size')} min={1} />
        <NumberField label="Istirahat batch min" value={s.batch_rest_min} onChange={set('batch_rest_min')} suffix="menit" />
        <NumberField label="Istirahat batch maks" value={s.batch_rest_max} onChange={set('batch_rest_max')} suffix="menit" />
        <NumberField label="Batas per hari" value={s.daily_cap} onChange={set('daily_cap')} min={1} />
        <div>
          <label className="label">Jam mulai</label>
          <input className="input" type="time" value={s.hour_start} onChange={(e) => set('hour_start')(e.target.value)} />
        </div>
        <div>
          <label className="label">Jam selesai</label>
          <input className="input" type="time" value={s.hour_end} onChange={(e) => set('hour_end')(e.target.value)} />
        </div>
        <div>
          <label className="label">Kode negara default</label>
          <input className="input" value={s.country_code} onChange={(e) => set('country_code')(e.target.value.replace(/\D/g, ''))} />
        </div>
      </div>
      {s.min_delay < 30 && <p className="text-sm text-yellow-300">⚠ Jeda di bawah 30 detik meningkatkan risiko nomor diblokir.</p>}
      {s.daily_cap > 100 && <p className="text-sm text-yellow-300">⚠ Lebih dari 100 pesan/hari ke nomor yang belum menyimpan kontak Anda sangat berisiko.</p>}
      <button className="btn-primary" onClick={onSave}>
        Simpan pengaturan
      </button>
    </div>
  );
}

function TemplateTab({ s, setS, onSave, sampleVars }) {
  const [seed, setSeed] = useState(0);
  const update = (i, v) => setS({ ...s, templates: s.templates.map((t, k) => (k === i ? v : t)) });
  return (
    <div className="space-y-4">
      <div className="card text-sm">
        <p className="font-semibold">Cara menulis template</p>
        <p className="mt-1 text-muted">
          Variabel ditulis dengan kurung ganda, mis. <code className="text-white">{'{{nama}}'}</code>. Variasi kata ditulis{' '}
          <code className="text-white">{'{Halo|Hai|Assalamu\'alaikum}'}</code>, satu akan dipilih acak per pesan. Format WA: *tebal*, _miring_.
        </p>
        <div className="mt-2 flex flex-wrap gap-1">
          {TEMPLATE_VARS.map(([k, d]) => (
            <span key={k} className="chip bg-white/10" title={d}>
              {`{{${k}}}`}
            </span>
          ))}
        </div>
      </div>
      {s.templates.map((t, i) => (
        <div key={i} className="card space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Template {i + 1}</p>
            <span className="text-xs text-muted">≈ {countVariants(t).toLocaleString('id-ID')} variasi kalimat</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <textarea className="input font-mono text-xs" rows={12} value={t} onChange={(e) => update(i, e.target.value)} />
            <div className="whitespace-pre-wrap rounded-lg bg-[#0b141a] p-3 text-sm leading-5 text-[#e9edef]">
              <div className="ml-auto w-fit max-w-full rounded-lg bg-[#005c4b] px-3 py-2">{renderTemplate(t, sampleVars, seed ? undefined : Math.random)}</div>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn-ghost btn-sm" onClick={() => setSeed(seed + 1)}>
              🔀 Acak ulang pratinjau
            </button>
            {s.templates.length > 1 && (
              <button className="btn-danger btn-sm" onClick={() => setS({ ...s, templates: s.templates.filter((_, k) => k !== i) })}>
                Hapus
              </button>
            )}
          </div>
        </div>
      ))}
      <div className="flex gap-2">
        <button className="btn-ghost" onClick={() => setS({ ...s, templates: [...s.templates, '{Halo|Hai} {{sapaan}} {{nama}}, ...\n{{link}}'] })}>
          + Tambah template
        </button>
        <button className="btn-primary" onClick={onSave}>
          Simpan template
        </button>
      </div>
      <p className="text-xs text-muted">Disarankan minimal 2–3 template berbeda. Setiap pesan memilih satu template secara acak.</p>
    </div>
  );
}

export default function Blast() {
  const toast = useToast();
  const now = useNow();
  const [tab, setTab] = useState('send');
  const [s, setS] = useState(null);
  const [content, setContent] = useState(null);
  const [guests, setGuests] = useState([]);
  const [cats, setCats] = useState([]);
  const [sentToday, setSentToday] = useState(0);
  const [logs, setLogs] = useState([]);
  // target
  const [selCats, setSelCats] = useState([]);
  const [includeFailed, setIncludeFailed] = useState(false);
  const [includeSent, setIncludeSent] = useState(false);
  // sesi
  const [queue, setQueue] = useState([]);
  const [idx, setIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [sentSession, setSentSession] = useState(0);
  const [waitUntil, setWaitUntil] = useState(0);
  const [waitReason, setWaitReason] = useState('');
  const [message, setMessage] = useState('');
  const [opened, setOpened] = useState(false);
  const inFlight = useRef(false);

  const load = useCallback(async () => {
    const [w, c, g, k, n, l] = await Promise.all([api.getWaSettings(), api.getContent(), api.listGuests(), api.listCategories(), api.countWaToday(), api.listWaLogs(50)]);
    setS({ ...DEFAULT_WA_SETTINGS, ...(w || {}) });
    setContent(mergeContent(c));
    setGuests(g);
    setCats(k);
    setSentToday(n);
    setLogs(l);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const catById = useMemo(() => Object.fromEntries(cats.map((c) => [c.id, c])), [cats]);
  const varsFor = useCallback(
    (g) => ({
      nama: g.name,
      sapaan: greetingFor(g),
      link: inviteUrl(g.code),
      kategori: catById[g.category_id]?.name || '',
      pasangan: content ? `${content.couple.bride.nickname} & ${content.couple.groom.nickname}` : '',
      tanggal: content?.date_label || '',
      kode: g.code,
    }),
    [catById, content]
  );

  const targets = useMemo(
    () =>
      guests.filter((g) => {
        if (!normalizePhone(g.phone, s?.country_code)) return false;
        if (selCats.length && !selCats.includes(g.category_id || '_none')) return false;
        if (g.wa_status === 'sent' && !includeSent) return false;
        if (g.wa_status === 'failed' && !includeFailed) return false;
        if (g.wa_status === 'skipped' && !includeFailed) return false;
        return true;
      }),
    [guests, selCats, includeFailed, includeSent, s]
  );
  const noPhone = guests.filter((g) => !normalizePhone(g.phone, s?.country_code)).length;

  const current = running || queue.length ? queue[idx] : null;

  // siapkan pesan untuk tamu saat ini
  useEffect(() => {
    if (current && s) {
      setMessage(renderTemplate(pickTemplate(s.templates), varsFor(current)));
      setOpened(false);
    }
  }, [current, s, varsFor]);

  const block = s ? blockReason({ sentToday, settings: s, now: new Date(now) }) : null;
  const waiting = waitUntil > now;

  const record = useCallback(
    async (g, status, extra = {}) => {
      const phone = normalizePhone(g.phone, s.country_code);
      await api.logWa({ guest_id: g.id, status, mode: s.mode, phone, message, ...extra });
      setLogs((l) => [{ id: Math.random(), guest_id: g.id, phone, status, mode: s.mode, created_at: new Date().toISOString(), error: extra.error }, ...l].slice(0, 50));
      setGuests((list) => list.map((x) => (x.id === g.id ? { ...x, wa_status: status } : x)));
    },
    [s, message]
  );

  const advance = useCallback(
    (wasSent) => {
      if (wasSent) {
        const n = sentSession + 1;
        setSentSession(n);
        setSentToday((x) => x + 1);
        const d = nextDelay(n, s);
        setWaitUntil(Date.now() + d.ms);
        setWaitReason(d.reason);
      }
      if (idx + 1 >= queue.length) {
        setRunning(false);
        toast('Antrean selesai 🎉');
      }
      setIdx((i) => i + 1);
    },
    [sentSession, s, idx, queue.length, toast]
  );

  // mode gateway: kirim otomatis
  useEffect(() => {
    if (!running || !s || s.mode !== 'gateway' || !current || waiting || inFlight.current) return;
    if (block) {
      setRunning(false);
      toast(block, 'error');
      return;
    }
    inFlight.current = true;
    (async () => {
      const phone = normalizePhone(current.phone, s.country_code);
      const res = await api.sendViaGateway({ phone, message, typing: s.typing });
      if (res?.ok) await record(current, 'sent');
      else await record(current, 'failed', { error: res?.detail || 'gagal' });
      advance(!!res?.ok);
      if (!res?.ok && /token|quota|kuota|disconnect|device/i.test(res?.detail || '')) {
        setRunning(false);
        toast(`Gateway: ${res.detail}. Pengiriman dihentikan.`, 'error');
      }
      inFlight.current = false;
    })();
  }, [running, s, current, waiting, block, message, record, advance, toast]);

  // jaga layar tetap menyala selama sesi
  useEffect(() => {
    let lock;
    if (running && 'wakeLock' in navigator) navigator.wakeLock.request('screen').then((l) => (lock = l)).catch(() => {});
    return () => lock?.release?.();
  }, [running]);

  const start = () => {
    if (!targets.length) return toast('Tidak ada tamu yang cocok dengan filter', 'error');
    const left = Math.max(0, s.daily_cap - sentToday);
    setQueue(targets);
    setIdx(0);
    setSentSession(0);
    setWaitUntil(0);
    setRunning(true);
    if (left < targets.length) toast(`Sisa kuota hari ini ${left} pesan. Sisanya lanjutkan besok.`);
  };
  const stop = () => {
    setRunning(false);
    setQueue([]);
    setIdx(0);
    load();
  };

  const saveSettings = async () => {
    await api.saveWaSettings(s);
    toast('Pengaturan WA disimpan');
  };

  if (!s || !content) return <Spinner />;
  const sampleGuest = guests[0] || { name: 'Budi Santoso', greeting: 'Kak', code: 'ABC1234' };

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">WA Blast aman</h1>
          <p className="text-sm text-muted">Kirim undangan personal tanpa membuat nomor WhatsApp Anda diblokir.</p>
        </div>
        <div className="rounded-lg bg-panel px-4 py-2 text-right ring-1 ring-white/10">
          <p className="text-[11px] uppercase tracking-wide text-muted">Terkirim hari ini</p>
          <p className="text-xl font-bold">
            {sentToday} <span className="text-sm font-normal text-muted">/ {s.daily_cap}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ['send', 'Kirim'],
          ['template', 'Template pesan'],
          ['settings', 'Pengaturan anti-blokir'],
          ['log', 'Riwayat'],
        ].map(([k, l]) => (
          <button key={k} className={tab === k ? 'btn-primary' : 'btn-ghost'} onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'send' && (
        <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4">
            <div className="card space-y-3">
              <p className="font-semibold">1. Pilih penerima</p>
              <div className="flex flex-wrap gap-2">
                {[...cats, { id: '_none', name: 'Tanpa kategori', color: '#666' }].map((c) => {
                  const on = selCats.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      disabled={running}
                      onClick={() => setSelCats(on ? selCats.filter((x) => x !== c.id) : [...selCats, c.id])}
                      className={`chip border px-3 py-1 ${on ? 'border-transparent' : 'border-white/15 bg-transparent text-white/70'}`}
                      style={on ? { backgroundColor: c.color, color: '#000' } : undefined}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-muted">Tidak memilih = semua kategori.</p>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={includeFailed} disabled={running} onChange={(e) => setIncludeFailed(e.target.checked)} />
                Sertakan yang gagal / dilewati
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={includeSent} disabled={running} onChange={(e) => setIncludeSent(e.target.checked)} />
                Sertakan yang sudah terkirim (kirim ulang)
              </label>
              <p className="text-sm">
                <b>{targets.length}</b> penerima siap.{' '}
                {noPhone > 0 && <span className="text-xs text-muted">({noPhone} tamu tanpa nomor valid tidak ikut)</span>}
              </p>
              <p className="text-xs text-muted">
                Estimasi: ±{formatDuration(((s.min_delay + s.max_delay) / 2) * 1000 * Math.min(targets.length, s.daily_cap) + Math.floor(Math.min(targets.length, s.daily_cap) / s.batch_size) * ((s.batch_rest_min + s.batch_rest_max) / 2) * 60000)} untuk{' '}
                {Math.min(targets.length, s.daily_cap)} pesan hari ini
                {targets.length > s.daily_cap ? `, ±${Math.ceil(targets.length / s.daily_cap)} hari total` : ''}.
              </p>
              {!running ? (
                <button className="btn-primary w-full" onClick={start} disabled={!targets.length}>
                  ▶ Mulai sesi ({s.mode === 'manual' ? 'manual' : 'otomatis'})
                </button>
              ) : (
                <div className="flex gap-2">
                  <button className="btn-ghost flex-1" onClick={() => setRunning(false)}>
                    ⏸ Jeda
                  </button>
                  <button className="btn-danger flex-1" onClick={stop}>
                    ■ Selesai
                  </button>
                </div>
              )}
              {!running && queue.length > 0 && idx < queue.length && (
                <button className="btn-light w-full" onClick={() => setRunning(true)}>
                  ▶ Lanjutkan ({queue.length - idx} tersisa)
                </button>
              )}
            </div>
            <div className="card">
              <p className="mb-2 font-semibold">Tips anti-blokir</p>
              <ul className="space-y-2">
                {TIPS.map(([i, t, d]) => (
                  <li key={t} className="flex gap-2 text-xs">
                    <span>{i}</span>
                    <span>
                      <b className="text-white">{t}.</b> <span className="text-muted">{d}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <div className="card space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-semibold">2. {s.mode === 'manual' ? 'Kirim satu per satu' : 'Pengiriman otomatis'}</p>
                {queue.length > 0 && (
                  <span className="text-xs text-muted">
                    {Math.min(idx + 1, queue.length)}/{queue.length} · sesi ini terkirim {sentSession}
                  </span>
                )}
              </div>
              {queue.length > 0 && (
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full bg-brand transition-all" style={{ width: `${(idx / queue.length) * 100}%` }} />
                </div>
              )}

              {!current && <p className="py-8 text-center text-sm text-muted">Pilih penerima lalu tekan “Mulai sesi”.</p>}

              {current && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold">
                        {displayName(current)}
                      </p>
                      <p className="font-mono text-xs text-muted">+{normalizePhone(current.phone, s.country_code)}</p>
                    </div>
                    <CategoryChip category={catById[current.category_id]} />
                  </div>
                  <textarea className="input text-sm" rows={9} value={message} onChange={(e) => setMessage(e.target.value)} disabled={s.mode === 'gateway' && running} />

                  {(waiting || block) && (
                    <div className={`rounded-md p-3 text-sm ${block ? 'bg-red-900/40' : 'bg-white/5'}`}>
                      {block ? (
                        block
                      ) : (
                        <>
                          <p>
                            {waitReason === 'batch_rest' ? '☕ Istirahat antar batch' : '⏳ Jeda acak'} — pesan berikutnya dalam <b>{formatDuration(waitUntil - now)}</b>
                          </p>
                          <p className="mt-1 text-xs text-muted">Jeda ini membuat pola kirim terlihat alami. Jangan dilewati.</p>
                        </>
                      )}
                    </div>
                  )}

                  {s.mode === 'manual' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={waLink(current.phone, message, s.link_kind)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => {
                          if (!running || waiting || block) return e.preventDefault();
                          setOpened(true);
                        }}
                        className={`btn col-span-2 bg-[#25D366] py-3 text-black hover:bg-[#1ebe5b] ${!running || waiting || block ? 'pointer-events-none opacity-40' : ''}`}
                      >
                        💬 Buka WhatsApp & kirim
                      </a>
                      <button
                        className="btn-primary"
                        disabled={!opened}
                        onClick={async () => {
                          await record(current, 'sent');
                          advance(true);
                        }}
                      >
                        ✓ Sudah terkirim
                      </button>
                      <button
                        className="btn-ghost"
                        onClick={async () => {
                          await record(current, 'skipped');
                          advance(false);
                        }}
                      >
                        Lewati
                      </button>
                      <button
                        className="btn-ghost col-span-2 text-xs"
                        onClick={async () => {
                          await record(current, 'failed', { error: 'ditandai gagal manual' });
                          advance(false);
                        }}
                      >
                        Nomor tidak terdaftar WA / gagal
                      </button>
                      <p className="col-span-2 text-xs text-muted">
                        Setelah WhatsApp terbuka, tekan tombol kirim di WhatsApp, kembali ke sini, lalu tekan “Sudah terkirim”. Tombol kirim berikutnya aktif setelah jeda selesai.
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted">
                      {running ? (inFlight.current ? 'Mengirim…' : waiting ? 'Menunggu jeda…' : 'Menyiapkan…') : 'Dijeda.'} Biarkan tab ini tetap terbuka & layar menyala selama pengiriman.
                    </p>
                  )}
                </>
              )}
            </div>
            <div className="card">
              <p className="mb-2 font-semibold">Aktivitas terakhir</p>
              <ul className="max-h-60 divide-y divide-white/5 overflow-auto text-xs">
                {logs.slice(0, 15).map((l) => {
                  const g = guests.find((x) => x.id === l.guest_id);
                  return (
                    <li key={l.id} className="flex justify-between gap-2 py-1.5">
                      <span className="truncate">{g?.name || l.phone}</span>
                      <span className={l.status === 'sent' ? 'text-green-400' : l.status === 'failed' ? 'text-red-400' : 'text-yellow-300'}>
                        {l.status} · {formatDateTime(l.created_at)}
                      </span>
                    </li>
                  );
                })}
                {!logs.length && <li className="py-2 text-muted">Belum ada pengiriman.</li>}
              </ul>
            </div>
          </div>
        </div>
      )}

      {tab === 'template' && <TemplateTab s={s} setS={setS} onSave={saveSettings} sampleVars={varsFor(sampleGuest)} />}
      {tab === 'settings' && <SettingsTab s={s} setS={setS} onSave={saveSettings} />}
      {tab === 'log' && (
        <div className="overflow-hidden rounded-xl border border-white/10">
          <ul className="divide-y divide-white/5 text-sm">
            {logs.map((l) => {
              const g = guests.find((x) => x.id === l.guest_id);
              return (
                <li key={l.id} className="grid gap-1 p-3 md:grid-cols-[1fr_auto_auto]">
                  <span>
                    {g?.name || '—'} <span className="font-mono text-xs text-muted">+{l.phone}</span>
                    {l.error && <span className="block text-xs text-red-300">{l.error}</span>}
                  </span>
                  <span className="text-xs text-muted">{l.mode}</span>
                  <span className="text-xs">
                    {l.status} · {formatDateTime(l.created_at)}
                  </span>
                </li>
              );
            })}
            {!logs.length && <li className="p-6 text-center text-muted">Belum ada riwayat.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
