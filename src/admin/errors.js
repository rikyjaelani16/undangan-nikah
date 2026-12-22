const SETUP = 'Database belum disiapkan. Jalankan setup_supabase.sql di SQL Editor Supabase.';

/** Mengubah error Supabase menjadi kalimat yang bisa ditindaklanjuti admin. */
export function explainError(error) {
  if (!error) return '';
  if (['42P01', 'PGRST205', 'PGRST202', 'PGRST204', '42703', '42883'].includes(error.code)) return SETUP;
  if (error.code === '42501') return 'Akses ditolak. Akun ini belum terdaftar sebagai admin.';
  if (error.message === 'Bucket not found') return SETUP;
  if (/fetch|network/i.test(error.message ?? '')) {
    return 'Tidak bisa menghubungi Supabase. Periksa koneksi dan VITE_SUPABASE_URL di .env.';
  }
  return error.message || 'Terjadi kesalahan.';
}
