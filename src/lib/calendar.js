// Pembuat berkas .ics (RFC 5545) untuk tombol "Simpan ke Kalender".

const escapeText = (value) =>
  String(value)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');

// Baris .ics maksimal 75 byte; sisanya disambung pada baris yang diawali spasi.
const fold = (line) => {
  const encoder = new TextEncoder();
  let result = '';
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) {
      result += '\r\n ';
      size = 1;
    }
    result += char;
    size += bytes;
  }
  return result;
};

const stamp = (date) => date.toISOString().replace(/[-:]|\.\d{3}/g, '');

const toDate = (tanggal, jam, offset) => {
  const date = new Date(`${tanggal}T${jam}:00${offset}`);
  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * Mengembalikan isi berkas .ics, atau null jika tanggal/jam mulai tidak valid.
 * `event` = { nama, tanggal: "2025-04-20", mulai: "08:00", selesai: "10:00" }
 */
export const buildIcs = ({ event, offset = '+07:00', location, couple }) => {
  const start = toDate(event?.tanggal, event?.mulai, offset);
  if (!start) return null;
  const end = toDate(event.tanggal, event.selesai, offset);

  const summary = [event.nama || 'Acara Pernikahan', couple]
    .filter(Boolean)
    .join(' - ');
  const place = [location?.nama, location?.alamat].filter(Boolean).join(', ');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Undangan Pernikahan//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${stamp(start)}-${encodeURIComponent(event.nama || 'acara')}@undangan`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    end && end > start && `DTEND:${stamp(end)}`,
    `SUMMARY:${escapeText(summary)}`,
    place && `LOCATION:${escapeText(place)}`,
    location?.maps_url &&
      `DESCRIPTION:${escapeText(`Peta lokasi: ${location.maps_url}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.filter(Boolean).map(fold).join('\r\n')}\r\n`;
};

export const downloadIcs = (content, filename) => {
  const url = URL.createObjectURL(
    new Blob([content], { type: 'text/calendar;charset=utf-8' })
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
