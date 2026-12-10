# NIKAHFIX v2 — Undangan Pernikahan + Admin + QR Check-in + Layar TV + WA Blast aman

Undangan digital bertema "streaming" (React + Vite + Tailwind + Supabase) yang sekarang dilengkapi:

| Fitur | Halaman |
|---|---|
| Undangan personal per tamu (nama, kategori, RSVP, e-ticket QR, amplop digital, ucapan, musik, hitung mundur) | `/i/KODE` |
| Undangan umum (format lama tetap jalan) | `/` atau `/?to=Nama+Tamu` |
| Panel admin: dashboard, tamu (+impor/ekspor CSV), kategori, konten, RSVP & ucapan | `/admin` |
| Scanner QR check-in (kamera HP/laptop) + pencarian manual + tamu walk-in | `/admin/scan` |
| Layar TV sambutan tamu, gaya beda per kategori, bisa difilter | `/tv`, `/tv?cat=vip,keluarga` |
| WA Blast anti-banned (manual dibantu / otomatis via Fonnte) | `/admin/blast` |

---

## 1. Coba cepat (mode demo, tanpa Supabase)

```bash
npm install
npm run dev
```

Buka `http://localhost:5173/admin`, password **admin**. Semua data tersimpan di browser itu saja (cocok untuk mencoba; layar TV & scanner hanya tersambung bila dibuka di browser yang sama).

## 2. Pasang untuk acara sungguhan (Supabase + Vercel, gratis)

1. **Buat project** di [supabase.com](https://supabase.com) (region Singapore).
2. **SQL Editor → New query →** tempel isi `supabase/schema.sql` → **Run**.
3. **Authentication → Users → Add user**: buat akun admin (email + password). Buat juga akun untuk penerima tamu bila perlu.
4. Daftarkan email-email itu sebagai staff (SQL Editor):
   ```sql
   insert into public.staff (email) values ('emailanda@gmail.com'), ('penerimatamu@gmail.com');
   ```
5. **Authentication → Sign In / Providers → Email**: matikan *Allow new users to sign up* (agar orang lain tidak bisa daftar).
6. Salin `.env.example` menjadi `.env`, isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (Project Settings → API), serta `VITE_PUBLIC_SITE_URL` (alamat website Anda).
7. Deploy ke **Vercel**: import repo, isi 3 environment variable yang sama, Deploy. `vercel.json` sudah mengatur routing.
8. Buka `/admin`, login, lalu isi **Konten** (mempelai, jadwal, foto) dan **Tamu**.

> Ucapan lama dari tabel `nikahfix` bisa dipindah, lihat komentar di akhir `schema.sql`.

## 3. Alur hari H

1. **Sebelum acara**: kirim link undangan personal (menu WA Blast). Tamu membuka link → isi RSVP → menyimpan e-ticket QR.
2. **Di meja penerima tamu**: HP/laptop staff membuka `/admin/scan` → scan QR tamu → check-in tercatat (jumlah orang bisa disesuaikan). Tamu lupa QR? Cari namanya. Tamu tak terdaftar? Tombol *walk-in*.
3. **Di TV/proyektor**: laptop yang tersambung ke TV membuka `/tv` (login staff) → tekan *Mulai Layar TV* (fullscreen + suara). Setiap check-in langsung muncul sambutan sesuai kategori:
   - Kategori diatur di **Admin → Kategori**: warna, label badge, gaya (Emas/VIP, Merah hangat, Klasik, Minimalis), judul & pesan sambutan, durasi tampil, tampil/tidak di TV.
   - Beberapa TV: `/tv?cat=vip` di lounge VIP, `/tv` di pintu utama, dst.
   - Tamu yang sama di-scan lagi tidak muncul dobel (ada tombol "Tampilkan lagi di TV").
4. QR juga bisa discan pakai kamera bawaan HP staff yang sudah login: link `/c/KODE` langsung melakukan check-in. Bila yang membuka bukan staff, ia diarahkan ke undangannya.

> Kamera hanya berfungsi lewat **HTTPS** (Vercel sudah HTTPS) atau `localhost`.

## 4. WA Blast tanpa diblokir

WhatsApp memblokir nomor yang mengirim **banyak pesan identik, cepat, ke nomor yang tidak menyimpan kontak Anda**. Fitur ini dibuat untuk menghindari pola itu:

- **Mode manual dibantu (default, paling aman)**: aplikasi menyiapkan pesan personal & membuka `wa.me`; Anda sendiri yang menekan kirim. Tombol berikutnya baru aktif setelah jeda acak selesai.
- **Jeda acak** (default 45–120 detik) + **istirahat per batch** (default tiap 15 pesan, 10–20 menit).
- **Batas harian** (default 50) & **jam kirim** (08:00–20:30). Nomor baru: mulai 20–30/hari.
- **Template berganti acak + spintax** `{Halo|Hai|Assalamu'alaikum}` + variabel `{{nama}}`, `{{sapaan}}`, `{{link}}`, `{{kategori}}`, `{{pasangan}}`, `{{tanggal}}`, `{{kode}}` → tidak ada dua pesan yang identik.
- Status per tamu (terkirim/gagal/dilewati) & riwayat, jadi bisa dilanjutkan besok tanpa dobel kirim.
- Tips: kirim dulu ke keluarga/teman dekat, ajak tamu membalas, jangan kirim ulang ke nomor yang gagal.

**Mode otomatis (opsional) via [Fonnte](https://fonnte.com)** — tetap memakai jeda/batas yang sama, berjalan selama tab admin terbuka:

```bash
npm i -g supabase
supabase login
supabase link --project-ref <ref-project-anda>
supabase functions deploy wa-send
supabase secrets set FONNTE_TOKEN=<token-device-fonnte>
```

Lalu di **WA Blast → Pengaturan** pilih *Otomatis via gateway*. Token tidak pernah sampai ke browser. Catatan: gateway WA tidak resmi tetap berisiko; gunakan nomor cadangan.

## 5. Struktur

```
src/
  invitation/        halaman undangan (sections.jsx = semua bagian)
  admin/             panel admin, scanner, WA blast
  tv/                layar TV + kartu sambutan per kategori
  lib/backend/       supabase.js (produksi) & local.js (mode demo)
  lib/throttle.js    aturan anti-banned (jeda, batch, batas harian, jam)
  lib/template.js    template + spintax
  lib/defaultContent.js  konten bawaan
supabase/schema.sql          tabel, RLS, fungsi, realtime, storage
supabase/functions/wa-send   Edge Function gateway Fonnte
```

Keamanan: daftar tamu **tidak bisa dibaca publik**. Tamu hanya bisa membuka datanya sendiri lewat kode undangan (fungsi `get_invitation`), mengirim RSVP & ucapan. Semua fitur admin/scan/TV dibatasi ke email di tabel `staff`.

`npm test` menjalankan unit test aturan anti-banned, template, nomor HP & CSV.
