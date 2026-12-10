import { createClient } from '@supabase/supabase-js';
import { makeCode } from '../code';

const env = import.meta.env;
export const SUPABASE_URL = env.VITE_SUPABASE_URL || env.VITE_APP_SUPABASE_URL;
const SUPABASE_KEY = env.VITE_SUPABASE_ANON_KEY || env.VITE_APP_SUPABASE_ANON_KEY;

export const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;

function check({ data, error }) {
  if (error) throw new Error(error.message);
  return data;
}

const GUEST_COLS =
  'id, code, name, greeting, phone, organization, category_id, max_pax, notes, opened_at, open_count, rsvp_status, rsvp_pax, rsvp_message, rsvp_at, checked_in_at, checked_in_pax, wa_status, wa_sent_at, wa_attempts, created_at';

async function getSetting(key) {
  const row = check(await supabase.from('app_settings').select('value').eq('key', key).maybeSingle());
  return row?.value || null;
}
async function setSetting(key, value) {
  check(await supabase.from('app_settings').upsert({ key, value, updated_at: new Date().toISOString() }));
}

async function fetchAllGuests() {
  // Supabase membatasi 1000 baris per request; ambil bertahap.
  const out = [];
  for (let from = 0; ; from += 1000) {
    const rows = check(await supabase.from('guests').select(GUEST_COLS).order('name').range(from, from + 999));
    out.push(...rows);
    if (rows.length < 1000) break;
  }
  return out;
}

export const supabaseBackend = {
  isDemo: false,

  // ---------- auth ----------
  async getSession() {
    return check(await supabase.auth.getSession()).session;
  },
  async signIn(email, password) {
    return check(await supabase.auth.signInWithPassword({ email, password })).session;
  },
  async signOut() {
    await supabase.auth.signOut();
  },
  onAuthChange(cb) {
    const { data } = supabase.auth.onAuthStateChange((_e, session) => cb(session));
    return () => data.subscription.unsubscribe();
  },
  async isStaff() {
    return !!check(await supabase.rpc('is_staff'));
  },

  // ---------- konten & pengaturan ----------
  getContent: () => getSetting('content'),
  saveContent: (c) => setSetting('content', c),
  getWaSettings: () => getSetting('wa'),
  saveWaSettings: (w) => setSetting('wa', w),

  // ---------- kategori ----------
  async listCategories() {
    return check(await supabase.from('categories').select('*').order('sort').order('name'));
  },
  async upsertCategory(c) {
    // eslint-disable-next-line no-unused-vars
    const { created_at, ...row } = c;
    return check(await supabase.from('categories').upsert(row).select().single());
  },
  async deleteCategory(id) {
    check(await supabase.from('categories').delete().eq('id', id));
  },

  // ---------- tamu ----------
  listGuests: fetchAllGuests,
  async upsertGuest(g) {
    // eslint-disable-next-line no-unused-vars
    const { category, created_at, ...row } = g;
    if (!row.id) {
      delete row.id;
      row.code = row.code || makeCode();
    }
    return check(await supabase.from('guests').upsert(row).select(GUEST_COLS).single());
  },
  async insertGuests(rows) {
    const out = [];
    for (let i = 0; i < rows.length; i += 500) {
      const chunk = rows.slice(i, i + 500).map((g) => ({ ...g, code: g.code || makeCode() }));
      out.push(...check(await supabase.from('guests').insert(chunk).select(GUEST_COLS)));
    }
    return out;
  },
  async updateGuests(ids, patch) {
    check(await supabase.from('guests').update(patch).in('id', ids));
  },
  async deleteGuests(ids) {
    check(await supabase.from('guests').delete().in('id', ids));
  },

  // ---------- publik ----------
  async getInvitation(code) {
    return check(await supabase.rpc('get_invitation', { p_code: String(code).toUpperCase() }));
  },
  async submitRsvp(code, { status, pax, message }) {
    return check(await supabase.rpc('submit_rsvp', { p_code: code, p_status: status, p_pax: Number(pax) || 0, p_message: message || '' }));
  },
  async listWishes() {
    return check(await supabase.from('wishes').select('id, name, message, color, created_at').eq('hidden', false).order('created_at').limit(500));
  },
  async postWish({ code, name, message, color }) {
    check(await supabase.rpc('post_wish', { p_code: code || null, p_name: name, p_message: message, p_color: color }));
  },

  // ---------- admin: ucapan ----------
  async listAllWishes() {
    return check(await supabase.from('wishes').select('*').order('created_at', { ascending: false }).limit(2000));
  },
  async setWishHidden(id, hidden) {
    check(await supabase.from('wishes').update({ hidden }).eq('id', id));
  },
  async deleteWish(id) {
    check(await supabase.from('wishes').delete().eq('id', id));
  },

  // ---------- check-in & TV ----------
  async checkIn(code, { pax, force } = {}) {
    return check(await supabase.rpc('check_in', { p_code: String(code).toUpperCase(), p_pax: Number(pax) || null, p_force: !!force }));
  },
  async setCheckinPax(guestId, pax) {
    check(await supabase.from('guests').update({ checked_in_pax: pax }).eq('id', guestId));
  },
  async undoCheckin(guestId) {
    check(await supabase.from('checkins').delete().eq('guest_id', guestId));
    check(await supabase.from('guests').update({ checked_in_at: null, checked_in_pax: null }).eq('id', guestId));
  },
  async listRecentCheckins(limit = 20) {
    const rows = check(
      await supabase
        .from('checkins')
        .select(`id, pax, created_at, guest:guests(${GUEST_COLS}, category:categories(*))`)
        .order('id', { ascending: false })
        .limit(limit)
    );
    return rows.filter((r) => r.guest);
  },
  subscribeCheckins(onEvent) {
    const ch = supabase
      .channel('checkins-tv')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'checkins' }, () => onEvent())
      .subscribe();
    return () => supabase.removeChannel(ch);
  },

  // ---------- WA ----------
  async logWa(entry) {
    check(await supabase.rpc('log_wa', { p_guest: entry.guest_id, p_status: entry.status, p_mode: entry.mode, p_phone: entry.phone, p_message: entry.message, p_error: entry.error || null }));
  },
  async countWaToday() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const { count, error } = await supabase
      .from('wa_logs')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'sent')
      .gte('created_at', start.toISOString());
    if (error) throw new Error(error.message);
    return count || 0;
  },
  async listWaLogs(limit = 100) {
    return check(await supabase.from('wa_logs').select('*').order('id', { ascending: false }).limit(limit));
  },
  async sendViaGateway({ phone, message, typing }) {
    const { data, error } = await supabase.functions.invoke('wa-send', { body: { phone, message, typing } });
    if (error) return { ok: false, detail: error.message };
    return data;
  },

  // ---------- media ----------
  async uploadMedia(file) {
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    check(await supabase.storage.from('media').upload(path, file, { cacheControl: '31536000', upsert: false }));
    return supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
  },
};
