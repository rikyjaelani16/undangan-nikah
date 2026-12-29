import supabase from '../lib/supabaseClient';

// Foto booth tersimpan di bucket publik `booth` sebagai <kode akses>/<id>.jpg (+ <id>-t.jpg
// untuk album), lalu dicatat di tabel nikah_foto lewat RPC nikah_foto_simpan.
// Kode akses (?k= di QR poster) diperiksa database; lihat setup_supabase.sql.
export const BOOTH_BUCKET = 'booth';
export const PHOTO_TABLE = 'nikah_foto';
export const BOOTH_TABLE = 'nikah_booth';
export const NAME_MAX = 60;
export const KEY_PATTERN = /^[a-z0-9]{8,32}$/;

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

// Acak kuat; crypto.randomUUID tidak ada di http. Sisa bias modulo diabaikan (36 dari 256).
const randomText = (length) =>
  Array.from(crypto.getRandomValues(new Uint8Array(length)), (byte) => ALPHABET[byte % ALPHABET.length]).join('');

/** Nama berkas foto: 20 karakter acak, tidak bisa ditebak. */
export const newPhotoId = () => randomText(20);
/** Kode akses booth baru untuk QR poster. */
export const newAccessKey = () => randomText(12);

// Saat "coba lagi", berkas yang sudah sempat terunggah tidak perlu diunggah ulang.
const alreadyThere = (error) =>
  /exists|duplicate/i.test(`${error?.message} ${error?.error ?? ''}`) || String(error?.statusCode) === '409';

/** Alamat berkas tanpa .jpg: "<folder>/<id>" (foto lama tanpa folder: "<id>"). */
export const photoPath = (photo) => (photo.folder ? `${photo.folder}/${photo.id}` : photo.id);

const publicUrl = (path) => (supabase ? supabase.storage.from(BOOTH_BUCKET).getPublicUrl(path).data.publicUrl : '');
export const photoUrl = (photo) => publicUrl(`${photoPath(photo)}.jpg`);
export const thumbUrl = (photo) => publicUrl(`${photoPath(photo)}-t.jpg`);

/** TRUE bila kode akses di QR berlaku dan booth aktif. */
export async function checkAccess(kunci) {
  if (!supabase) return { ok: true };
  if (!KEY_PATTERN.test(kunci)) return { ok: false };
  const { data, error } = await supabase.rpc('nikah_booth_cek', { p_kunci: kunci });
  if (error) {
    console.error('Pemeriksaan kode akses booth gagal:', error);
    return { ok: false, error };
  }
  return { ok: Boolean(data) };
}

/**
 * Mengunggah foto tamu (tanpa login). id dari newPhotoId; id yang sama dipakai lagi saat
 * mencoba ulang. Gagal melempar Error berisi kalimat untuk tamu; detail ke console.
 */
export async function savePhoto({ blob, thumb }, { nama, id, kunci, jumlah }) {
  if (!supabase) throw new Error('Album mempelai belum disiapkan, jadi foto hanya tersimpan di HP kamu.');
  const bucket = supabase.storage.from(BOOTH_BUCKET);
  const options = { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false };
  const base = `${kunci}/${id}`;

  const { error: uploadError } = await bucket.upload(`${base}.jpg`, blob, options);
  if (uploadError && !alreadyThere(uploadError)) {
    console.error('Unggah foto booth gagal:', uploadError);
    throw new Error(
      /row-level security|unauthorized|403/i.test(uploadError.message)
        ? 'Booth sedang tidak aktif, jadi foto belum terkirim ke album. Fotonya tetap bisa kamu simpan.'
        : 'Foto belum terkirim ke album mempelai. Periksa sinyal lalu coba lagi.'
    );
  }
  // Gambar kecil hanya mempercepat album admin; boleh gagal.
  const { error: thumbError } = await bucket.upload(`${base}-t.jpg`, thumb, options);
  if (thumbError && !alreadyThere(thumbError)) console.warn('Gambar kecil foto booth gagal diunggah:', thumbError);

  const { error } = await supabase.rpc('nikah_foto_simpan', {
    p_kunci: kunci,
    p_id: id,
    p_nama: String(nama ?? '').trim().slice(0, NAME_MAX) || null,
    p_jumlah: jumlah,
  });
  if (error) {
    console.error('Pencatatan foto booth gagal:', error);
    throw new Error('Foto belum tercatat di album mempelai. Coba lagi sebentar.');
  }
  return id;
}
