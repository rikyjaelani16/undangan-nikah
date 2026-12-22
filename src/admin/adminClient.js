import { createSupabase } from '../lib/supabaseClient';

// Klien khusus admin: sesi login disimpan di browser.
export default createSupabase({
  persistSession: true,
  autoRefreshToken: true,
  storageKey: 'undangan-admin',
});
