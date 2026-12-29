import { useEffect, useRef, useState } from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** true sekali elemen pertama kali terlihat (untuk memulai animasi lanskap di penutup). */
export function useInView(rootMargin = '0px 0px -10% 0px') {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || seen) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin, seen]);

  return [ref, seen];
}

/** Lapisan lanskap mengikuti penunjuk sedikit (paralaks), kecuali gerak dikurangi. */
export function usePointerParallax(enabled) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element || prefersReducedMotion()) return undefined;

    let frame = 0;
    let point = null;
    const apply = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const x = ((point.x - rect.left) / rect.width - 0.5) * 2;
      const y = ((point.y - rect.top) / rect.height - 0.5) * 2;
      element.style.setProperty('--mx', Math.max(-1, Math.min(1, x)).toFixed(3));
      element.style.setProperty('--my', Math.max(-1, Math.min(1, y)).toFixed(3));
    };
    const handle = (event) => {
      point = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(apply);
    };
    window.addEventListener('pointermove', handle, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handle);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);

  return ref;
}
