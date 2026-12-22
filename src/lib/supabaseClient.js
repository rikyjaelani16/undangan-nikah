import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const WISH_TABLE = import.meta.env.VITE_APP_TABLE_NAME || 'nikahfix';

// null bila belum dikonfigurasi, supaya undangan tetap tampil tanpa Supabase.
export function createSupabase(auth) {
  if (!url || !key) return null;

  try {
    return createClient(url, key, { auth });
  } catch (error) {
    console.error('Konfigurasi Supabase tidak valid:', error);
    return null;
  }
}

// Klien halaman undangan: selalu sebagai tamu, walaupun admin sedang login di browser
// yang sama, sehingga ucapan tersembunyi tidak pernah muncul di undangan.
export default createSupabase({
  persistSession: false,
  autoRefreshToken: false,
  detectSessionInUrl: false,
  storageKey: 'undangan-publik',
});
