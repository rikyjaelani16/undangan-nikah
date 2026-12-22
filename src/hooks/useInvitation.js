import { useEffect, useRef, useState } from 'react';
import useMusic from './useMusic';

const getGuestName = () =>
  new URLSearchParams(window.location.search).get('to')?.trim().slice(0, 60) || '';

/** Alur sampul yang dipakai semua desain: nama tamu, buka undangan, dan musik. */
export default function useInvitation(musicUrl) {
  const [guest] = useState(getGuestName);
  const [opened, setOpened] = useState(false);
  const music = useMusic(musicUrl);
  const mainRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = opened ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [opened]);

  // Tombol di sampul hilang setelah diklik, jadi fokus dipindah ke isi undangan.
  useEffect(() => {
    if (opened) mainRef.current.focus({ preventScroll: true });
  }, [opened]);

  const open = () => {
    // Harus dipanggil langsung dari klik agar browser mengizinkan audio.
    music.play();
    setOpened(true);
  };

  return { guest, opened, open, music, mainRef };
}
