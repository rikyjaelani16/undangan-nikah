// Aturan "anti-banned" untuk WA blast: jeda acak, istirahat per batch, batas harian, jam kirim.

export const DEFAULT_WA_SETTINGS = {
  mode: 'manual', // 'manual' (wa.me satu per satu) | 'gateway' (Fonnte via Edge Function)
  link_kind: 'wa.me', // 'wa.me' | 'web' | 'app'
  country_code: '62',
  min_delay: 45, // detik
  max_delay: 120,
  batch_size: 15,
  batch_rest_min: 10, // menit
  batch_rest_max: 20,
  daily_cap: 50,
  hour_start: '08:00',
  hour_end: '20:30',
  typing: true,
  templates: [
    "{Assalamu'alaikum|Halo|Hai} {{sapaan}} {{nama}} {🙏|😊|✨}\n\n{Dengan penuh kebahagiaan|Tanpa mengurangi rasa hormat|Dengan memohon rahmat Allah SWT}, kami {mengundang|bermaksud mengundang} {{sapaan}} {{nama}} untuk hadir di hari pernikahan kami, *{{pasangan}}*.\n\n📅 {{tanggal}}\n💌 {Undangan & QR check-in|Detail acara dan QR masuk}: {{link}}\n\n{Mohon konfirmasi kehadiran lewat link di atas ya|Jangan lupa isi konfirmasi kehadiran di link tersebut ya|Kami tunggu konfirmasi kehadirannya di link tersebut}. {Terima kasih|Matur nuwun|Hatur nuhun} {🤍|🙏|😊}",
    "{Halo|Hai|Selamat {pagi|siang|sore}} {{sapaan}} {{nama}}!\n\n{Kabar bahagia|Ada kabar gembira} dari kami, *{{pasangan}}* {akan menikah|akan melangsungkan pernikahan} pada {{tanggal}}. {Kami sangat berharap|Merupakan kehormatan bagi kami bila} {{sapaan}} {{nama}} {berkenan hadir|bisa datang}.\n\n{Undangan digital|Link undangan}: {{link}}\n{Simpan QR di dalamnya untuk check-in di lokasi ya|QR di undangan tersebut dipakai untuk masuk ke lokasi ya}.\n\n{Salam hangat|Terima kasih banyak} {🙏|🤍}",
  ],
};

export function randomBetween(min, max, rnd = Math.random) {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return lo + rnd() * (hi - lo);
}

/** Jeda (ms) sebelum pesan berikutnya. sentInSession = jumlah pesan yang sudah terkirim di sesi ini. */
export function nextDelay(sentInSession, s, rnd = Math.random) {
  const batch = Math.max(1, Number(s.batch_size) || 1);
  if (sentInSession > 0 && sentInSession % batch === 0) {
    return { ms: Math.round(randomBetween(s.batch_rest_min, s.batch_rest_max, rnd) * 60000), reason: 'batch_rest' };
  }
  return { ms: Math.round(randomBetween(s.min_delay, s.max_delay, rnd) * 1000), reason: 'normal' };
}

function toMinutes(hhmm) {
  const [h, m] = String(hhmm || '0:0').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function isWithinHours(date, start, end) {
  const now = date.getHours() * 60 + date.getMinutes();
  const a = toMinutes(start);
  const b = toMinutes(end);
  if (a === b) return true;
  return a < b ? now >= a && now < b : now >= a || now < b;
}

/** Cek apakah boleh kirim sekarang. Return null bila boleh, atau alasan (string) bila tidak. */
export function blockReason({ sentToday, settings, now = new Date() }) {
  if (sentToday >= Number(settings.daily_cap || 0)) return `Batas harian ${settings.daily_cap} pesan sudah tercapai. Lanjutkan besok.`;
  if (!isWithinHours(now, settings.hour_start, settings.hour_end))
    return `Di luar jam kirim (${settings.hour_start}–${settings.hour_end}). Pesan di jam istirahat lebih mudah dianggap spam.`;
  return null;
}

export function formatDuration(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m ? `${m}m ${String(r).padStart(2, '0')}d` : `${r} detik`;
}
