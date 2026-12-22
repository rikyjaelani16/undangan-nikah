import { useEffect, useRef, useState } from 'react';

/** Menyalin teks; bila ditolak, teks di `targetRef` dipilih agar bisa disalin manual. */
export default function useCopy() {
  const targetRef = useRef(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!status) return undefined;
    const timer = setTimeout(() => setStatus(''), 4000);
    return () => clearTimeout(timer);
  }, [status]);

  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(`${label} tersalin.`);
    } catch {
      window.getSelection()?.selectAllChildren(targetRef.current);
      setStatus('Gagal menyalin otomatis. Silakan salin teks yang terpilih.');
    }
  };

  return { targetRef, status, copy };
}
