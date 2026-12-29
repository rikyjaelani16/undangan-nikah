# NIKAHFIX

**NIKAHFIX** adalah website undangan pernikahan bergaya editorial yang tenang dan elegan: sampul dengan nama tamu, kutipan ayat, profil mempelai, hitung mundur, cerita, jadwal acara dan lokasi, saran busana, galeri, hadiah, ucapan beserta konfirmasi kehadiran, dan penutup. Proyek ini dibangun dengan **React** dan **Vite**, ditata dengan **TailwindCSS**, dan memakai **Supabase** untuk menyimpan ucapan.

## Dua Halaman Terpisah

| Alamat | Untuk | Isi |
| --- | --- | --- |
| `/` | Tamu | Undangan. |
| `/admin` | Pengelola (wajib login) | Daftar tamu dan tautan WhatsApp, ucapan dan RSVP, serta edit isi undangan. |
| `/tv` | Layar penyambutan (wajib login admin) | Nama tamu yang baru check-in lewat scan QR. |
| `/booth` | Tamu, lewat QR di poster booth | Foto booth di HP: berfoto dengan bingkai undangan, simpan ke HP, salinannya masuk album mempelai. |

Cara membuat akun admin ada di bagian [Halaman Admin](#halaman-admin).

## Lima Pilihan Desain

Isinya sama, tampilannya berbeda. Pilih di `/admin` tab **Isi Undangan > Desain undangan**, lalu **Simpan** (tanpa admin: ubah `tema` di `config.json`).

| `tema` | Tampilan | Pratinjau tanpa menyimpan |
| --- | --- | --- |
| `bunga` | Elegan dengan bunga 3D | `/?tema=bunga` |
| `doodle` | Coretan tangan, krem dan marun | `/?tema=doodle` |
| `kecil` | Foto masa kecil, pengantin coretan, pemutar musik | `/?tema=kecil` |
| `pasundan` | Adat Sunda: tirai batik mega mendung, lukisan rumah adat dan alam, marun dan hijau | `/?tema=pasundan` |
| `scrapbook` | Kertas krem, polaroid di tali, bunga kering, huruf kuas | `/?tema=scrapbook` |

Desain doodle punya dua foto opsional, `foto_doodle_sampul` dan `foto_doodle_utama`. PNG tanpa latar tampil seperti stiker; bila kosong dipakai foto sampul.

Desain masa kecil punya tiga foto opsional: `foto_kecil_sampul` (foto berdua), `foto_kecil_pria`, dan `foto_kecil_wanita` (wajah yang ditempel di atas gambar pengantin). Paling bagus PNG tanpa latar. Bila kosong dipakai foto sampul dan foto mempelai; tanpa foto mempelai, wajahnya digambar.

## Demo

[NIKAHFIX - Demo](https://nikahfix-v01.vercel.app/) (bisa jadi masih menampilkan versi desain sebelumnya sampai di-deploy ulang).

## Nama Tamu di Tautan

Tambahkan parameter `?to=` agar nama tamu muncul di sampul undangan:

[https://nikahfix-v01.vercel.app/?to=tajul+dan+gorbon](https://nikahfix-v01.vercel.app/?to=tajul+dan+gorbon)

Gunakan `+` atau `%20` sebagai pengganti spasi. Karakter `&` di dalam nama harus ditulis `%26`. Nama dibatasi 60 karakter.

## Teknologi yang Digunakan

- **React** dan **Vite**: antarmuka dan bundler.
- **TailwindCSS**: tata letak dan warna.
- **Supabase**: database untuk ucapan tamu.
- **Vercel**: hosting demo.

## Instalasi

1. **Clone Repository**:

   `git clone https://github.com/rikyjaelani16/undangan-nikah.git`

2. **Masuk ke Direktori Proyek**:

   `cd undangan-nikah`

3. **Instal Dependensi** (pastikan Node.js sudah terpasang):

   `npm install`

4. **Jalankan Proyek**:

   `npm run dev`

5. **Buka di Browser**:

   `http://localhost:5173`

Perintah lain: `npm run build` (hasil produksi di folder `dist/`), `npm run preview` (mencoba hasil build), dan `npm run lint`.

---

## Mengisi Data Undangan

Isi undangan bisa diubah dari halaman `/admin` (tab **Isi Undangan**) dan disimpan di Supabase. File `src/data/config.json` adalah isi awal, dan menjadi cadangan bila Supabase belum disiapkan atau tidak bisa dihubungi. Setelah Anda menyimpan dari halaman admin, isi di database yang dipakai, sehingga perubahan pada `config.json` tidak lagi terlihat. File gambar dan musik diletakkan di folder `public/`, lalu ditulis dengan path yang diawali `/` (contoh: `/images/foto.webp` untuk file `public/images/foto.webp`).

| Kunci | Isi |
| --- | --- |
| `mempelai.wanita`, `mempelai.pria` | `panggilan`, `nama`, `foto`, `bapak`, `ibu`, `anak_ke` (contoh `Putri pertama`), dan `instagram` (nama akun tanpa `@`). Jika `foto` dikosongkan, yang tampil adalah inisial. Jika `instagram` dikosongkan, tautannya tidak tampil. |
| `tanggal` | Tanggal pernikahan dengan format `TTTT-BB-HH`, contoh `2025-04-20`. Nama hari dihitung otomatis. |
| `foto_sampul` | Foto utama di sampul. |
| `musik_url` | File musik latar. Musik mulai setelah tamu membuka undangan. |
| `pembuka` | `salam`, `ayat`, dan `sumber` ayat. |
| `sambutan` | Daftar paragraf, satu teks per paragraf. |
| `cerita` | Daftar bab cerita: `waktu` (teks bebas, contoh `Maret 2021`), `judul`, `isi`, `foto` (boleh kosong). |
| `acara` | Daftar acara: `nama`, `tanggal`, `mulai`, `selesai` (format jam `08:00`). |
| `zona_waktu` | `label` yang ditampilkan (WIB/WITA/WIT) dan `offset` (`+07:00`, `+08:00`, `+09:00`). |
| `lokasi` | `nama`, `alamat`, `maps_url` (tombol buka peta), dan `maps_embed_url` (peta di halaman). |
| `busana` | Saran busana tamu: `keterangan` dan daftar `warna` dalam kode hex, contoh `#3E4A38`. |
| `turut_mengundang` | Daftar nama keluarga yang turut mengundang. |
| `galeri` | Daftar path foto. Teks kosong `""` menampilkan bingkai pengganti. |
| `hadiah` | `pesan` dan daftar `rekening`, masing-masing berisi `bank`, `nomor`, `atas_nama`. |
| `hadiah.kado` | Alamat pengiriman kado: `penerima` dan `alamat`. Kosongkan jika tidak menerima kiriman. |
| `tampilkan` | `true` atau `false` untuk bagian `sambutan`, `mempelai`, `cerita`, `acara`, `galeri`, `hadiah`, `ucapan`, `hitung_mundur`, `busana`, `turut_mengundang`. |

Untuk mendapatkan `maps_embed_url`: buka lokasi di Google Maps, pilih **Share** lalu **Embed a map**, dan salin hanya isi atribut `src`. Pastikan titik di peta sama dengan alamat dan `maps_url`.

**Sebelum dibagikan ke tamu**, ganti semua data contoh, terutama nomor rekening, alamat kado, lokasi, jam acara, warna busana, dan nama keluarga. Hitung mundur mengacu pada acara pertama di `acara`; setelah waktunya lewat, angka hitung mundur tidak tampil lagi. Judul serta pratinjau tautan (Open Graph) diatur terpisah di `index.html`; `og:image` perlu URL lengkap setelah di-deploy.

---

# Cara Integrasi Supabase di NIKAHFIX (Untuk Pemula)

NIKAHFIX menggunakan **Supabase** untuk menyimpan ucapan tamu. Pengaturannya mudah dan tidak memerlukan kemampuan memprogram.

## Langkah 1: Buat Proyek Supabase

1. Kunjungi [Supabase.com](https://supabase.com) lalu daftar atau login.
2. Klik tombol **"New Project"**.
3. Pilih Organisasi dan beri nama proyek Anda (misalnya: `Undangan Nikah Ku`).
4. Buat **Database Password** (simpan baik-baik atau gunakan tombol _Generate a password_).
5. Pilih Region (disarankan "Singapore" agar lebih cepat).
6. Klik **"Create New Project"** dan tunggu sampai proyek siap.

## Langkah 2: Buat Tabel Supabase Otomatis

Kita perlu tempat menyimpan pesan tamu (namanya _Table_). Script-nya sudah disiapkan.

1. Di Dashboard Supabase, pilih **"SQL Editor"** (ikon `< >`) di menu kiri.
2. Klik tombol **"New Query"**.
3. Buka file `setup_supabase.sql` di folder proyek ini, lalu salin seluruh isinya.
4. Tempel ke layar "SQL Editor".
5. Klik tombol **"Run"** (atau tekan `Ctrl` + `Enter`).
6. Jika muncul pesan "Success", tabel Anda sudah siap.

_(Script ini membuat tabel `nikahfix` dan mengizinkan semua pengunjung membaca serta mengirim ucapan.)_

### Konfirmasi Kehadiran

Pilihan kehadiran disimpan di kolom `attendance`. Jika tabel Anda dibuat sebelum fitur ini ada, **jalankan ulang seluruh isi `setup_supabase.sql`** di SQL Editor. Script aman dijalankan berulang kali dan data ucapan lama tidak dihapus. Selama script belum dijalankan ulang, pilihan kehadiran tamu tidak tersimpan.

## Langkah 3: Sambungkan NIKAHFIX dengan Supabase

1. Di Dashboard Supabase, masuk ke **"Project Settings"** (ikon roda gigi), lalu menu **"API"**.
2. Di folder proyek, salin file `.env.example` menjadi file baru bernama **`.env`**.
3. Isi file `.env` dengan data dari Supabase:

```env
VITE_SUPABASE_URL=isi dengan "Project URL"
VITE_SUPABASE_ANON_KEY=isi dengan key "anon" / "public"
VITE_APP_TABLE_NAME=nikahfix
```

4. Hentikan lalu jalankan ulang `npm run dev` agar nilai baru terbaca.

Jangan pernah memakai key `service_role` di sini, karena isi `.env` yang diawali `VITE_` ikut terkirim ke browser. Jika `.env` belum diisi, bagian ucapan tidak ditampilkan.

Saat deploy (misalnya di Vercel), masukkan tiga variabel yang sama di pengaturan **Environment Variables**.

## Halaman Admin

1. Jalankan seluruh isi `setup_supabase.sql` di **SQL Editor** (Langkah 2 di atas).
2. Di Supabase, buka **Authentication > Users > Add user**, lalu isi email dan kata sandi. Centang **Auto Confirm User**.
3. Daftarkan akun itu sebagai admin lewat **SQL Editor** (ganti emailnya):

```sql
INSERT INTO public.nikah_admins (user_id)
SELECT id FROM auth.users WHERE email = 'email-anda@contoh.com'
ON CONFLICT DO NOTHING;
```

4. Buka `http://localhost:5173/admin` (atau `https://domain-anda/admin`) lalu masuk.

Login saja tidak cukup: hanya akun yang terdaftar di `nikah_admins` yang bisa melihat daftar tamu atau mengubah data. Aturan ini ditegakkan di database (Row Level Security), bukan hanya di tampilan. Untuk keamanan tambahan, matikan pendaftaran akun baru di **Authentication > Sign In / Providers**.

- **Tamu**: tambahkan tamu satu per satu atau sekaligus, salin tautan pribadinya, atau kirim lewat WhatsApp. Buka halaman admin dari alamat yang sudah di-deploy (atau isi kolom alamat situs), agar tautannya tidak mengarah ke `localhost`.
- **Ucapan & RSVP**: lihat jumlah yang hadir dan berhalangan, sembunyikan atau hapus ucapan, dan unduh CSV.
- **Isi Undangan**: ubah teks, tanggal, acara, rekening, dan unggah foto atau musik (maks. 10 MB per berkas). Klik **Simpan** agar tampil di undangan.

- **Foto Booth**:
  - **Akses**: halaman `/booth` hanya terbuka lewat QR di poster (QR berisi kode akses `?k=`; tanpa kode yang berlaku halaman terkunci dan database menolak unggahan). Matikan **Booth aktif** setelah acara; **Ganti kode** membuat poster lama tidak berlaku.
  - **Desain untuk dicetak**: poster bertema berisi QR dalam ukuran A4, A3, A2, A1, X-Banner 60×160 cm, atau Roll-up 80×200 cm. **Unduh PDF** untuk dikirim ke percetakan (ukuran fisik tepat, 100–300 dpi, bleed 3 mm opsional), **Unduh JPG**, atau cetak sendiri (A4/A3).
  - **Di HP tamu**: pilih bingkai 1 atau 2 foto, berfoto lewat kamera (dengan timer, foto kedua diambil otomatis) atau pilih dari galeri, lalu simpan fotonya (4R, 1200×1800 px). Kamera langsung hanya jalan di HTTPS; di `http` tamu tetap bisa memotret lewat kamera bawaan HP.
  - **Album**: salinan setiap foto masuk ke tab ini: lihat, unduh satu per satu atau semua sekaligus (ZIP), dan hapus.

Judul dan pratinjau tautan di `index.html` tidak ikut berubah dari halaman admin.

Rute `/admin`, `/tv`, dan `/booth` sudah diatur untuk Vercel (`vercel.json`) dan Netlify (`public/_redirects`). Di hosting lain, arahkan rute itu ke `index.html`.

## Struktur Proyek

- `src/data/config.json` - seluruh isi undangan.
- `src/components/sections/` - bagian-bagian halaman.
- `src/components/ui/` - komponen kecil yang dipakai ulang.
- `src/hooks/` - logika bersama, seperti pemutar musik.
- `src/lib/` - klien Supabase dan format tanggal.
- `src/App.jsx` - susunan halaman undangan.
- `src/admin/` - halaman admin.
- `src/themes/doodle/` - desain kedua.
- `tools/flora/` - pembuat gambar bunga 3D.
- `public/` - gambar, ikon, dan musik.
- `arsip-aset/` - aset lama yang sudah tidak dipakai. Folder ini tidak ikut di-commit dan tidak ikut di-deploy. Beberapa file di dalamnya tidak tersimpan di git, jadi periksa dulu sebelum menghapus folder ini.
- `.env` - kredensial Supabase (tidak ikut di-commit).
- `setup_supabase.sql` - script pengaturan database.

Berawal dari proyek [NIKAHFIX](https://github.com/arifintajul4/nikahfix) oleh arifintajul4.
