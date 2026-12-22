import { useEffect, useState } from 'react';

// Ikon garis 24x24.
const ITEMS = [
  { id: 'beranda', label: 'Beranda', path: 'M3 11l9-8 9 8M5 9.500V21h5v-6h4v6h5V9.500' },
  { id: 'mempelai', label: 'Mempelai', path: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.870M16 3.130a4 4 0 0 1 0 7.750' },
  { id: 'acara', label: 'Acara', path: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM16 3v4M8 3v4M3 11h18' },
  { id: 'galeri', label: 'Galeri', path: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.500 10a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3M21 15l-5-5L5 21' },
  { id: 'ucapan', label: 'Ucapan', path: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' },
];

/** Menu melayang di bawah; titiknya menandai bagian yang sedang dibaca. */
export default function Nav() {
  const [present, setPresent] = useState([]);
  const [active, setActive] = useState('beranda');

  useEffect(() => {
    // Bagian yang disembunyikan di admin tidak punya tombol.
    setPresent(ITEMS.filter((item) => document.getElementById(item.id)).map((item) => item.id));

    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.5;
      let current = 'beranda';
      for (const { id } of ITEMS) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <nav
      aria-label="Bagian undangan"
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-30 flex -translate-x-1/2 gap-1 rounded-full bg-marun px-3 py-1 shadow-[0_10px_24px_-8px_rgba(43,42,37,0.5)]"
    >
      {ITEMS.filter((item) => present.includes(item.id)).map((item) => (
        <button
          key={item.id}
          type="button"
          aria-label={item.label}
          aria-current={active === item.id ? 'location' : undefined}
          onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' })}
          className={`relative flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-krem ${
            active === item.id ? 'text-krem' : 'text-krem/50'
          }`}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round">
            <path d={item.path} />
          </svg>
          {active === item.id && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-krem" />}
        </button>
      ))}
    </nav>
  );
}
