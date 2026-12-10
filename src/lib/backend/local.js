// Mode DEMO: semua data disimpan di localStorage browser ini (tanpa Supabase).
// Cocok untuk mencoba fitur. Layar TV & scanner hanya tersambung bila dibuka di browser yang sama.
import { DEFAULT_CATEGORIES, DEFAULT_CONTENT } from '../defaultContent';
import { DEFAULT_WA_SETTINGS } from '../throttle';
import { makeCode } from '../code';

const KEY = 'nikahfix_demo_v2';
const SESSION_KEY = 'nikahfix_demo_session';
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('nikahfix_demo') : null;
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));
const now = () => new Date().toISOString();

function seed() {
  const categories = DEFAULT_CATEGORIES.map((c) => ({ ...c, id: uid(), created_at: now() }));
  const cat = (slug) => categories.find((c) => c.slug === slug).id;
  const sample = [
    ['H. Ahmad Fauzi', 'Bapak', '081234567801', 'vip', 2, 'PT TMMIN'],
    ['Siti Rahmawati', 'Ibu', '081234567802', 'vip', 2, 'Dinas Pendidikan'],
    ['Darto & Keluarga', 'Om', '081234567803', 'keluarga', 4],
    ['Rina Marlina', 'Tante', '081234567804', 'keluarga', 2],
    ['Budi Santoso', 'Kak', '081234567805', 'teman', 2, 'Teman kuliah'],
    ['Dewi Lestari', 'Kak', '081234567806', 'teman', 1],
    ['Rizky Pratama', 'Mas', '081234567807', 'umum', 2],
  ];
  const guests = sample.map(([name, greeting, phone, slug, max_pax, organization = '']) => ({
    id: uid(),
    code: makeCode(),
    name,
    greeting,
    phone,
    organization,
    category_id: cat(slug),
    max_pax,
    notes: '',
    opened_at: null,
    open_count: 0,
    rsvp_status: 'pending',
    rsvp_pax: null,
    rsvp_message: '',
    rsvp_at: null,
    checked_in_at: null,
    checked_in_pax: null,
    wa_status: 'pending',
    wa_sent_at: null,
    wa_attempts: 0,
    created_at: now(),
  }));
  return {
    content: DEFAULT_CONTENT,
    wa: DEFAULT_WA_SETTINGS,
    categories,
    guests,
    wishes: [
      { id: 1, guest_id: null, name: 'Rina', message: 'Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah!', color: '#ffdb58', hidden: false, created_at: now() },
    ],
    checkins: [],
    walogs: [],
    seq: 2,
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* abaikan */
  }
  const db = seed();
  save(db);
  return db;
}
function save(db) {
  localStorage.setItem(KEY, JSON.stringify(db));
}
function mutate(fn) {
  const db = load();
  const out = fn(db);
  save(db);
  return out;
}
const delay = (v) => new Promise((r) => setTimeout(() => r(v), 60));
const withCategory = (db, g) => ({ ...g, category: db.categories.find((c) => c.id === g.category_id) || null });

const authListeners = new Set();

export const localBackend = {
  isDemo: true,

  // ---------- auth ----------
  async getSession() {
    const s = localStorage.getItem(SESSION_KEY);
    return s ? JSON.parse(s) : null;
  },
  async signIn(email, password) {
    if (password !== 'admin') throw new Error('Mode demo: gunakan password "admin".');
    const session = { user: { email: email || 'admin@demo' } };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    authListeners.forEach((cb) => cb(session));
    return session;
  },
  async signOut() {
    localStorage.removeItem(SESSION_KEY);
    authListeners.forEach((cb) => cb(null));
  },
  onAuthChange(cb) {
    authListeners.add(cb);
    return () => authListeners.delete(cb);
  },
  async isStaff() {
    return !!localStorage.getItem(SESSION_KEY);
  },

  // ---------- konten & pengaturan ----------
  async getContent() {
    return delay(load().content);
  },
  async saveContent(content) {
    mutate((db) => (db.content = content));
  },
  async getWaSettings() {
    return delay(load().wa);
  },
  async saveWaSettings(wa) {
    mutate((db) => (db.wa = wa));
  },

  // ---------- kategori ----------
  async listCategories() {
    return delay([...load().categories].sort((a, b) => (a.sort || 0) - (b.sort || 0)));
  },
  async upsertCategory(c) {
    return mutate((db) => {
      if (c.id) {
        const i = db.categories.findIndex((x) => x.id === c.id);
        db.categories[i] = { ...db.categories[i], ...c };
        return db.categories[i];
      }
      const row = { ...c, id: uid(), created_at: now() };
      db.categories.push(row);
      return row;
    });
  },
  async deleteCategory(id) {
    mutate((db) => {
      db.categories = db.categories.filter((c) => c.id !== id);
      db.guests.forEach((g) => g.category_id === id && (g.category_id = null));
    });
  },

  // ---------- tamu ----------
  async listGuests() {
    return delay(load().guests.slice().sort((a, b) => a.name.localeCompare(b.name)));
  },
  async upsertGuest(g) {
    return mutate((db) => {
      if (g.id) {
        const i = db.guests.findIndex((x) => x.id === g.id);
        db.guests[i] = { ...db.guests[i], ...g };
        return db.guests[i];
      }
      const row = {
        rsvp_status: 'pending',
        wa_status: 'pending',
        wa_attempts: 0,
        open_count: 0,
        max_pax: 2,
        ...g,
        id: uid(),
        code: g.code || makeCode(),
        created_at: now(),
      };
      db.guests.push(row);
      return row;
    });
  },
  async insertGuests(rows) {
    return mutate((db) => {
      const out = rows.map((g) => ({
        rsvp_status: 'pending',
        wa_status: 'pending',
        wa_attempts: 0,
        open_count: 0,
        max_pax: 2,
        ...g,
        id: uid(),
        code: g.code || makeCode(),
        created_at: now(),
      }));
      db.guests.push(...out);
      return out;
    });
  },
  async updateGuests(ids, patch) {
    mutate((db) => db.guests.forEach((g) => ids.includes(g.id) && Object.assign(g, patch)));
  },
  async deleteGuests(ids) {
    mutate((db) => {
      db.guests = db.guests.filter((g) => !ids.includes(g.id));
      db.checkins = db.checkins.filter((c) => !ids.includes(c.guest_id));
    });
  },

  // ---------- publik (halaman undangan) ----------
  async getInvitation(code) {
    return mutate((db) => {
      const g = db.guests.find((x) => x.code === String(code).toUpperCase());
      if (!g) return null;
      g.opened_at = g.opened_at || now();
      g.open_count = (g.open_count || 0) + 1;
      const c = db.categories.find((x) => x.id === g.category_id);
      return {
        code: g.code,
        name: g.name,
        greeting: g.greeting,
        max_pax: g.max_pax,
        rsvp_status: g.rsvp_status,
        rsvp_pax: g.rsvp_pax,
        rsvp_message: g.rsvp_message,
        checked_in_at: g.checked_in_at,
        category: c ? { name: c.name, slug: c.slug, color: c.color, badge: c.badge } : null,
      };
    });
  },
  async submitRsvp(code, { status, pax, message }) {
    return mutate((db) => {
      const g = db.guests.find((x) => x.code === code);
      if (!g) throw new Error('Undangan tidak ditemukan');
      g.rsvp_status = status;
      g.rsvp_pax = status === 'yes' ? Math.min(Math.max(1, Number(pax) || 1), g.max_pax || 1) : 0;
      g.rsvp_message = message || '';
      g.rsvp_at = now();
      return { rsvp_status: g.rsvp_status, rsvp_pax: g.rsvp_pax };
    });
  },
  async listWishes() {
    return delay(load().wishes.filter((w) => !w.hidden).map(({ name, message, color, created_at, id }) => ({ id, name, message, color, created_at })));
  },
  async postWish({ code, name, message, color }) {
    mutate((db) => {
      const g = code ? db.guests.find((x) => x.code === code) : null;
      db.wishes.push({ id: db.seq++, guest_id: g?.id || null, name, message, color, hidden: false, created_at: now() });
    });
  },

  // ---------- admin: ucapan ----------
  async listAllWishes() {
    return delay(load().wishes.slice().reverse());
  },
  async setWishHidden(id, hidden) {
    mutate((db) => db.wishes.forEach((w) => w.id === id && (w.hidden = hidden)));
  },
  async deleteWish(id) {
    mutate((db) => (db.wishes = db.wishes.filter((w) => w.id !== id)));
  },

  // ---------- check-in & TV ----------
  async checkIn(code, { pax, force } = {}) {
    const res = mutate((db) => {
      const g = db.guests.find((x) => x.code === String(code).toUpperCase());
      if (!g) return { status: 'not_found' };
      const already = !!g.checked_in_at;
      if (already && !force) return { status: 'already', guest: withCategory(db, g) };
      const p = Math.max(1, Number(pax) || g.rsvp_pax || 1);
      g.checked_in_at = g.checked_in_at || now();
      g.checked_in_pax = p;
      const row = { id: db.seq++, guest_id: g.id, pax: p, created_at: now() };
      db.checkins.push(row);
      return { status: already ? 'reshown' : 'ok', guest: withCategory(db, g), checkin: row };
    });
    if (res.checkin) channel?.postMessage({ type: 'checkin', id: res.checkin.id });
    return res;
  },
  async setCheckinPax(guestId, pax) {
    mutate((db) => db.guests.forEach((g) => g.id === guestId && (g.checked_in_pax = pax)));
  },
  async undoCheckin(guestId) {
    mutate((db) => {
      db.guests.forEach((g) => g.id === guestId && Object.assign(g, { checked_in_at: null, checked_in_pax: null }));
      db.checkins = db.checkins.filter((c) => c.guest_id !== guestId);
    });
  },
  async listRecentCheckins(limit = 20) {
    const db = load();
    return db.checkins
      .slice(-limit)
      .reverse()
      .map((c) => {
        const g = db.guests.find((x) => x.id === c.guest_id);
        return g ? { ...c, guest: withCategory(db, g) } : null;
      })
      .filter(Boolean);
  },
  subscribeCheckins(onEvent) {
    const handler = (e) => e.data?.type === 'checkin' && onEvent();
    channel?.addEventListener('message', handler);
    const onStorage = (e) => e.key === KEY && onEvent();
    window.addEventListener('storage', onStorage);
    return () => {
      channel?.removeEventListener('message', handler);
      window.removeEventListener('storage', onStorage);
    };
  },

  // ---------- WA ----------
  async logWa(entry) {
    mutate((db) => {
      db.walogs.push({ id: db.seq++, created_at: now(), ...entry });
      const g = db.guests.find((x) => x.id === entry.guest_id);
      if (g) {
        g.wa_status = entry.status;
        g.wa_attempts = (g.wa_attempts || 0) + 1;
        if (entry.status === 'sent') g.wa_sent_at = now();
      }
    });
  },
  async countWaToday() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return load().walogs.filter((l) => l.status === 'sent' && new Date(l.created_at) >= start).length;
  },
  async listWaLogs(limit = 100) {
    return load().walogs.slice(-limit).reverse();
  },
  async sendViaGateway() {
    // Simulasi gateway di mode demo
    await new Promise((r) => setTimeout(r, 600));
    return { ok: true, detail: 'DEMO: pesan disimulasikan, tidak benar-benar terkirim' };
  },

  // ---------- media ----------
  async uploadMedia(file) {
    if (file.size > 400 * 1024) throw new Error('Mode demo hanya menerima file < 400 KB. Pakai Supabase untuk upload file besar, atau tempel URL.');
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  },

  async resetDemo() {
    localStorage.removeItem(KEY);
    load();
  },
};
