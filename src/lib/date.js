const toDate = (iso) => new Date(`${iso}T00:00:00`);

// Tanggal yang salah format ditampilkan apa adanya, bukan membuat halaman blank.
const format = (iso, options) => {
  const date = toDate(iso);
  return Number.isNaN(date.getTime())
    ? iso
    : new Intl.DateTimeFormat('id-ID', options).format(date);
};

/** "2025-04-20" -> "Minggu, 20 April 2025" */
export const formatLongDate = (iso) =>
  format(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** "2025-04-20" -> "20 . 04 . 2025" */
export const formatDotDate = (iso = '') => String(iso).split('-').reverse().join(' . ');
