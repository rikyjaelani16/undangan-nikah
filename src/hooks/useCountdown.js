import { useEffect, useState } from 'react';
import { useContent } from '../context/content';

const DAY = 24 * 60 * 60 * 1000;

/** Hitung mundur ke acara pertama. Mengembalikan null bila tanggalnya tidak valid. */
export default function useCountdown() {
  const { acara, zona_waktu: timezone } = useContent();
  const event = acara?.[0];
  const offset = timezone?.offset || '+07:00';
  const target = new Date(`${event?.tanggal}T${event?.mulai || '00:00'}:00${offset}`).getTime();
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (Number.isNaN(target) || Date.now() >= target) return undefined;

    const id = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= target) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [target]);

  if (Number.isNaN(target)) return null;

  const remaining = target - now;
  const seconds = Math.floor(Math.max(0, remaining) / 1000);

  return {
    event,
    upcoming: remaining > 0,
    today: remaining <= 0 && -remaining < DAY,
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  };
}
