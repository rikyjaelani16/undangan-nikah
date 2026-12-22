const isDate = (value = '') =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00`).getTime());

const isTime = (value = '') => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

const isHttps = (value) => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

const isHex = (value = '') => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);

/** Daftar masalah yang harus diperbaiki sebelum disimpan. */
export function validate(content) {
  const errors = [];
  const { mempelai, tanggal, acara = [], lokasi = {}, busana = {} } = content;

  if (!mempelai.wanita.panggilan?.trim()) errors.push('Nama panggilan mempelai wanita masih kosong.');
  if (!mempelai.pria.panggilan?.trim()) errors.push('Nama panggilan mempelai pria masih kosong.');
  if (!isDate(tanggal)) errors.push('Tanggal pernikahan belum diisi.');

  acara.forEach((event, index) => {
    const name = event.nama?.trim() || `Acara ${index + 1}`;
    if (!event.nama?.trim()) errors.push(`Acara ${index + 1}: nama acara masih kosong.`);
    if (!isDate(event.tanggal)) errors.push(`${name}: tanggal belum diisi.`);
    if (!isTime(event.mulai)) errors.push(`${name}: jam mulai belum diisi.`);
    else if (event.selesai && !(isTime(event.selesai) && event.selesai > event.mulai)) {
      errors.push(`${name}: jam selesai harus setelah jam mulai, atau kosongkan.`);
    }
  });

  if (lokasi.maps_url && !isHttps(lokasi.maps_url)) {
    errors.push('Tautan Google Maps harus diawali https://');
  }
  if (lokasi.maps_embed_url && !isHttps(lokasi.maps_embed_url)) {
    errors.push('Peta sematan harus berupa alamat https:// atau kode iframe dari Google Maps.');
  }

  (busana.warna ?? []).forEach((item, index) => {
    if (!isHex(typeof item === 'string' ? item : item.kode)) {
      errors.push(`Warna busana ${index + 1}: kode warna tidak valid.`);
    }
  });

  return errors;
}

/** Membuang baris kosong yang tidak berguna sebelum disimpan. */
export function clean(content) {
  const filled = (list = []) => list.filter((line) => String(line).trim());
  const hadiah = content.hadiah ?? {};

  return {
    ...content,
    sambutan: filled(content.sambutan),
    turut_mengundang: filled(content.turut_mengundang),
    hadiah: {
      ...hadiah,
      rekening: (hadiah.rekening ?? []).filter((account) =>
        [account.bank, account.nomor, account.atas_nama].some((value) => value?.trim())
      ),
    },
  };
}
