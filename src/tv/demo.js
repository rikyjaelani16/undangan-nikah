// Data palsu untuk pratinjau layar TV saat development (/tv?demo=1).
// Hanya dipakai di balik import.meta.env.DEV, jadi tidak ikut build produksi.

const DEMO_GUESTS = [
  { nama: 'Bapak H. Ahmad Fauzi & Keluarga', instansi: 'PT Sinar Jaya Abadi', kategori: 'VVIP', warna: '#B8860B' },
  { nama: 'Ibu Ratna Kusumawardani', instansi: 'Bank Nusantara', kategori: 'VIP', warna: '#7A2E3A' },
  { nama: 'Dimas Prasetyo', instansi: '', kategori: 'Keluarga', warna: '#3F6B4F' },
  { nama: 'Siti Nurhaliza', instansi: 'Universitas Padjadjaran', kategori: 'Reguler', warna: '#5B6770' },
  { nama: 'Rizal', instansi: '', kategori: null, warna: null },
];

const EARLIER_GUESTS = [
  { nama: 'Keluarga Besar Wiranata', instansi: '', kategori: 'Keluarga', warna: '#3F6B4F' },
  { nama: 'Drs. Bambang Sutrisno', instansi: 'Dinas Pendidikan Kota Bandung', kategori: 'VIP', warna: '#7A2E3A' },
  { nama: 'Anisa Rahma', instansi: 'PT Kreasi Digital', kategori: 'Reguler', warna: '#5B6770' },
];

export function startDemoFeed({ onArrival, onRecent, onStatus, onCount }) {
  let id = 100;
  let count = 41;
  const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60000).toISOString();

  onStatus('live');
  onCount(count);
  onRecent(
    EARLIER_GUESTS.map((guest, index) => ({
      ...guest,
      id: 90 - index,
      tamu_id: `demo-awal-${index}`,
      created_at: minutesAgo(index * 3 + 2),
    }))
  );

  const params = new URLSearchParams(window.location.search);
  // ?demo=idle: tanpa kedatangan; ?demo=burst: beberapa tamu sekaligus (uji antrean).
  if (params.get('demo') === 'idle') return () => {};

  const arrive = () => {
    // Tiap kedatangan demo adalah tamu berbeda (tidak ada scan ulang di log TV).
    const guest = DEMO_GUESTS[(id - 100) % DEMO_GUESTS.length];
    const round = Math.floor((id - 100) / DEMO_GUESTS.length);
    id += 1;
    count += 1;
    const nama = round ? `${guest.nama} (${round + 1})` : guest.nama;
    onArrival({ ...guest, nama, id, tamu_id: `demo-${id}`, created_at: new Date().toISOString() }, { announce: true });
    onCount(count);
  };

  const first = setTimeout(() => {
    arrive();
    if (params.get('demo') === 'burst') [1, 2, 3].forEach(arrive);
  }, 2500);
  const timer = setInterval(arrive, 12000);
  return () => {
    clearTimeout(first);
    clearInterval(timer);
  };
}
