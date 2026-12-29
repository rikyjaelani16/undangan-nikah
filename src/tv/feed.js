import adminClient from '../admin/adminClient';

const TABLE = 'nikah_checkin';
const COLUMNS = 'id, tamu_id, nama, instansi, kategori, warna, ulang, created_at';
export const RECENT_SIZE = 6;
const RETRY_MS = 5000;
// Cadangan bila realtime diam-diam terputus: cek baris baru secara berkala.
const POLL_MS = 15000;
// Kedatangan yang terlewat lebih lama dari ini tidak lagi dimunculkan sebagai kartu.
const LATE_MS = 3 * 60 * 1000;

/**
 * Sumber data layar TV dari Supabase: realtime INSERT nikah_checkin + polling cadangan.
 * handlers: onArrival(row, { announce }), onRecent(rows), onStatus('connecting'|'live'|'error'), onCount(n)
 * Mengembalikan fungsi untuk berhenti.
 */
export function startSupabaseFeed({ onArrival, onRecent, onStatus, onCount }) {
  let stopped = false;
  let channel = null;
  let retryTimer = null;
  let lastId = null;
  const seen = new Set();

  const loadCount = async () => {
    const { count, error } = await adminClient
      .from('nikah_tamu')
      .select('id', { count: 'exact', head: true })
      .not('checkin_at', 'is', null);
    if (!error && !stopped) onCount(count ?? 0);
  };

  const deliver = (row, announce) => {
    if (stopped || !row?.id || seen.has(row.id)) return;
    seen.add(row.id);
    lastId = Math.max(lastId ?? 0, row.id);
    // Scan ulang tidak lagi dicatat database; baris lama bertanda ulang tetap dilewati.
    if (row.ulang) return;
    onArrival(row, { announce });
    loadCount();
  };

  const catchUp = async () => {
    if (lastId === null) {
      // Pertama kali: isi daftar "baru tiba" tanpa memunculkan kartu.
      const { data, error } = await adminClient
        .from(TABLE)
        .select(COLUMNS)
        .order('id', { ascending: false })
        .limit(RECENT_SIZE);
      if (error || stopped) return;
      data.forEach((row) => seen.add(row.id));
      lastId = Math.max(lastId ?? 0, data[0]?.id ?? 0);
      onRecent(data.filter((row) => !row.ulang));
      return;
    }
    const { data, error } = await adminClient
      .from(TABLE)
      .select(COLUMNS)
      .gt('id', lastId)
      .order('id', { ascending: true })
      .limit(30);
    if (error || stopped) return;
    const cutoff = Date.now() - LATE_MS;
    data.forEach((row) => deliver(row, new Date(row.created_at).getTime() >= cutoff));
  };

  const subscribe = () => {
    if (stopped) return;
    onStatus('connecting');
    const current = adminClient.channel(`tv-checkin-${Math.random().toString(36).slice(2)}`);
    channel = current;
    current
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: TABLE }, ({ new: row }) =>
        deliver(row, true)
      )
      .subscribe((status) => {
        if (stopped || channel !== current) return;
        if (status === 'SUBSCRIBED') {
          onStatus('live');
          catchUp();
          loadCount();
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          onStatus('error');
          channel = null;
          adminClient.removeChannel(current);
          clearTimeout(retryTimer);
          retryTimer = setTimeout(subscribe, RETRY_MS);
        }
      });
  };

  subscribe();
  const pollTimer = setInterval(catchUp, POLL_MS);

  return () => {
    stopped = true;
    clearTimeout(retryTimer);
    clearInterval(pollTimer);
    if (channel) adminClient.removeChannel(channel);
    channel = null;
  };
}
