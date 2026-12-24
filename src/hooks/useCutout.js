import { useEffect, useState } from 'react';

/** Benar bila foto berlatar transparan (PNG potongan), sehingga bisa tampil sebagai stiker. */
export default function useCutout(src) {
  const [cutout, setCutout] = useState(false);

  useEffect(() => {
    setCutout(false);
    if (!src) return undefined;
    let cancelled = false;
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0, 32, 32);
        const { data } = context.getImageData(0, 0, 32, 32);
        let clear = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] < 40) clear += 1;
        if (!cancelled) setCutout(clear > 60);
      } catch {
        // Gambar dari domain lain tanpa izin CORS: anggap foto biasa.
      }
    };
    image.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  return cutout;
}
