import { useEffect, useRef, useState } from 'react';

/** Memunculkan isinya sekali, saat pertama kali tergulir ke layar. */
export default function Reveal({ children, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    // Rotasi pada blok yang lebih tinggi dari layar terlihat sangat terdistorsi.
    setFlat(ref.current.offsetHeight > window.innerHeight);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0, rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  // Yang diamati pembungkusnya, karena posisi elemen yang diputar bergeser jauh.
  return (
    <div ref={ref} className={className}>
      <div className={`reveal ${flat ? 'reveal-flat' : ''} ${visible ? 'reveal-in' : ''}`}>
        {children}
      </div>
    </div>
  );
}
