// Konten bawaan undangan (diambil dari data/config.json lama). Semua bisa diubah di Admin > Konten.
export const DEFAULT_CONTENT = {
  site_title: 'Slamet & Fatma — Undangan Pernikahan',
  couple: {
    bride: {
      nickname: 'Fatma',
      name: 'Fatmawati',
      father: 'Suyadi',
      mother: 'Parjinem',
      photo: 'https://slametandfatma.wedding/galeri/fatmaa.jpeg',
      instagram: '',
    },
    groom: {
      nickname: 'Slamet',
      name: 'Slamet Riyadi',
      father: 'Arpa',
      mother: 'Hasiri',
      photo: 'https://slametandfatma.wedding/galeri/slamett.jpeg',
      instagram: '',
    },
  },
  wedding_datetime: '2025-04-20T08:00',
  date_label: 'Minggu, 20 April 2025',
  timezone_label: 'WIB',
  events: [
    {
      name: 'Akad Nikah',
      date: '2025-04-20',
      start: '08:00',
      end: '10:00',
      venue: 'Kediaman Mempelai Wanita',
      address: 'Bekasi, Jawa Barat',
      maps_url: 'https://maps.app.goo.gl/CMA4urZ4bbFhvDoA8',
    },
    {
      name: 'Resepsi',
      date: '2025-04-20',
      start: '11:00',
      end: '14:00',
      venue: 'Kediaman Mempelai Wanita',
      address: 'Bekasi, Jawa Barat',
      maps_url: 'https://maps.app.goo.gl/CMA4urZ4bbFhvDoA8',
    },
  ],
  hero_image: '/images/thumbnail.webp',
  video_url: '',
  audio_url: '/media/song.mp3',
  intro:
    'Setelah Slamet dan Fatma dipertemukan dalam situasi yang tepat, di mana keduanya telah siap untuk memulai hubungan bersama, tibalah mereka di awal perjalanan baru menuju pernikahan.',
  quote: '"Segala sesuatu Kami ciptakan berpasang-pasangan agar kamu mengingat (kebesaran Allah)."',
  quote_source: 'Q.S. Az-Zariyat: 49',
  breaking_news_img: 'https://slametandfatma.wedding/galeri/news.jpg',
  breaking_news:
    'Halo! Karena kalian adalah orang penting yang mengisi hari-hari kami, kami ingin informasikan bahwa kami akan segera menikah! <3\n\nTapi sebelumnya, kami mohon maaf kepada teman dan kerabat semua karena tidak bisa mengundang kalian hadir di hari bahagia kami, dikarenakan pernikahan kami bersifat intimate wedding yang dilaksanakan di Bekasi dan hanya dihadiri oleh keluarga dan orang terdekat.\n\nWalaupun begitu, kami harapkan sebaik-baiknya doa untuk kelancaran pernikahan dan hari-hari bahagia setelahnya.\n\nDengan penuh cinta,\nThe bride and groom <3',
  love_story: [
    {
      image_url: 'https://slametandfatma.wedding/galeri/story1.jpeg',
      title: 'Episode 1: How We Met Each Other that Time',
      duration: '2015',
      description:
        'Slamet dan Fatma pertama kali bertemu pada tahun 2015 sebagai teman satu regu saat masa orientasi siswa Sekolah Menengah Kejuruan.',
    },
    {
      image_url: 'https://slametandfatma.wedding/galeri/story2.jpg',
      title: 'Episode 2: A Love That Grows With Time',
      duration: '2016',
      description:
        'Selama 1 tahun berteman, akhirnya mereka menyadari bahwa perasaan yang mereka miliki satu sama lain bukan hanya sebatas teman sekolah belaka, melainkan...',
    },
    {
      image_url: 'https://slametandfatma.wedding/galeri/story3.jpeg',
      title: 'Episode 3: Choose to Spend Life Together',
      duration: '2024',
      description: 'Setelah 8 tahun lebih menjalin hubungan, pada Desember 2024 Slamet menyampaikan niatnya untuk melamar Fatma.',
    },
    {
      image_url: 'https://slametandfatma.wedding/galeri/story4.jpeg',
      title: 'Final Episode: The Beginning of Forever',
      duration: '2025',
      description:
        'Ketika hari H itu datang, Slamet dan Fatma akan berbagi kisah haru mereka di sini. Sampai bertemu lagi di cerita bahagia selanjutnya!',
    },
  ],
  gallery: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `https://slametandfatma.wedding/galeri/${n}.jpg`),
  maps_embed_url:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.2186564568997!2d105.75484540000001!3d-1.6225196000000002!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e23ad5f50173607%3A0xd1ca675aab4741c9!2sMbak%20Hasiri!5e0!3m2!1sen!2sid!4v1744121209620!5m2!1sen!2sid',
  maps_url: 'https://maps.app.goo.gl/CMA4urZ4bbFhvDoA8',
  gifts: [{ bank: 'BCA', number: '1234567890', holder: 'Fatmawati' }],
  gift_address: '',
  closing: 'Thank you for checking up all the things up there!\nCan’t wait to see u again! <3',
  show_menu: {
    breaking_news: true,
    events: true,
    bride_and_groom: true,
    love_story: true,
    gallery: true,
    rsvp: true,
    ticket: true,
    gift: true,
    wish: true,
  },
  tv: {
    headline: 'Selamat Datang',
    subline: 'di Hari Bahagia Kami',
    idle_text: 'Silakan tunjukkan QR undangan Anda kepada penerima tamu',
    background: '/images/thumbnail.webp',
    show_recent: true,
    show_counter: true,
    chime: true,
  },
};

/** Gabungkan konten tersimpan dengan bawaan agar field baru selalu ada. */
export function mergeContent(saved) {
  const s = saved || {};
  return {
    ...DEFAULT_CONTENT,
    ...s,
    couple: {
      bride: { ...DEFAULT_CONTENT.couple.bride, ...(s.couple?.bride || {}) },
      groom: { ...DEFAULT_CONTENT.couple.groom, ...(s.couple?.groom || {}) },
    },
    show_menu: { ...DEFAULT_CONTENT.show_menu, ...(s.show_menu || {}) },
    tv: { ...DEFAULT_CONTENT.tv, ...(s.tv || {}) },
  };
}

export const DEFAULT_CATEGORIES = [
  {
    name: 'VIP',
    slug: 'vip',
    color: '#D4AF37',
    badge: 'VIP GUEST',
    style: 'gold',
    welcome_title: 'Selamat Datang, Tamu Kehormatan',
    welcome_message: 'Terima kasih telah berkenan hadir. Silakan menuju area VIP.',
    show_on_tv: true,
    tv_duration: 10,
    sort: 1,
  },
  {
    name: 'Keluarga',
    slug: 'keluarga',
    color: '#E50914',
    badge: 'KELUARGA',
    style: 'warm',
    welcome_title: 'Selamat Datang, Keluarga Tercinta',
    welcome_message: 'Kehadiran keluarga adalah restu terbesar bagi kami.',
    show_on_tv: true,
    tv_duration: 8,
    sort: 2,
  },
  {
    name: 'Teman',
    slug: 'teman',
    color: '#48CAE4',
    badge: 'SAHABAT',
    style: 'classic',
    welcome_title: 'Selamat Datang',
    welcome_message: 'Terima kasih sudah datang merayakan bersama kami!',
    show_on_tv: true,
    tv_duration: 6,
    sort: 3,
  },
  {
    name: 'Umum',
    slug: 'umum',
    color: '#A3A1A1',
    badge: 'TAMU UNDANGAN',
    style: 'classic',
    welcome_title: 'Selamat Datang',
    welcome_message: 'Terima kasih atas kehadiran dan doa restunya.',
    show_on_tv: true,
    tv_duration: 6,
    sort: 4,
  },
];
