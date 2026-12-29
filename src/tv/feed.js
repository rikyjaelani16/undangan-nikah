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
 * Sumber data layar TV dari Supabase: realtime INSERT/DELETE nikah_checkin + polling cadangan.
 * handlers: onArrival(row, { announce }), onRecent(rows), onStatus('connecting'|'live'|'error'), onCount(n),
 *   onRemove(id): log dihapus (check-in direset atau tamu dihapus),
 *   onSync(rows): isi terbaru daftar "baru tiba" menurut database (menggantikan daftar lama).
 * Mengembalikan fungsi untuk berhenti.
 */
export function startSupabaseFeed({ onArrival, onRecent, onStatus, onCount, onRemove, onSync }) {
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

  /**
   * Log terbaru yang tamunya masih tercatat hadir. Tamu yang check-in-nya direset
   * (checkin_at kosong) atau sudah dihapus tidak ikut, walaupun log lamanya masih ada.
   */
  const loadValidRecent = async () => {
    const { data, error } = await adminClient
      .from(TABLE)
      .select(COLUMNS)
      .order('id', { ascending: false })
      .limit(RECENT_SIZE * 5);
    if (error) return null;
    const rows = data.filter((row) => !row.ulang && row.tamu_id);
    const ids = [...new Set(rows.map((row) => row.tamu_id))];
    if (ids.length === 0) return { all: data, valid: [] };
    const { data: present, error: guestError } = await adminClient
      .from('nikah_tamu')
      .select('id')
      .in('id', ids)
      .not('checkin_at', 'is', null);
    if (guestError) return null;
    const hadir = new Set(present.map((guest) => guest.id));
    return { all: data, valid: rows.filter((row) => hadir.has(row.tamu_id)) };
  };

  // Menyamakan daftar "baru tiba" dengan database, supaya tamu yang check-in-nya direset hilang.
  const sync = async () => {
    const result = await loadValidRecent();
    if (result && !stopped) onSync(result.valid);
  };

  const remove = (id) => {
    if (stopped || !id) return;
    onRemove(id);
    sync();
    loadCount();
  };

  const catchUp = async () => {
    if (lastId === null) {
      // Pertama kali: isi daftar "baru tiba" tanpa memunculkan kartu.
      const result = await loadValidRecent();
      if (!result || stopped) return;
      result.all.forEach((row) => seen.add(row.id));
      lastId = Math.max(lastId ?? 0, result.all[0]?.id ?? 0);
      onRecent(result.valid);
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
      // Baris lama pada DELETE hanya berisi primary key (id), dan itu cukup.
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: TABLE }, ({ old }) => remove(old?.id))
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
  // Cadangan: kedatangan baru, penghapusan yang terlewat, dan jumlah hadir.
  const pollTimer = setInterval(async () => {
    await catchUp();
    if (lastId !== null) {
      sync();
      loadCount();
    }
  }, POLL_MS);

  return () => {
    stopped = true;
    clearTimeout(retryTimer);
    clearInterval(pollTimer);
    if (channel) adminClient.removeChannel(channel);
    channel = null;
  };
}
