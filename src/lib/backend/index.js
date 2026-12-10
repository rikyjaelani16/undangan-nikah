import { supabase, supabaseBackend } from './supabase';
import { localBackend } from './local';

/** Pakai Supabase bila VITE_SUPABASE_URL & KEY diisi; selain itu mode DEMO (localStorage). */
export const api = supabase ? supabaseBackend : localBackend;
export default api;
