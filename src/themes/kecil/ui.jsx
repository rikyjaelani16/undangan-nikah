import { Fragment, useEffect, useRef, useState } from 'react';
import useCutout from '../../hooks/useCutout';

/** Teks yang muncul kata demi kata saat pertama kali terlihat. */
export function Words({ as: Tag = 'p', children, className = '', step = 90 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const words = String(children ?? '').split(/\s+/).filter(Boolean);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  // Teks panjang dipercepat agar tamu tidak menunggu lebih dari sekitar dua detik.
  const delay = Math.min(step, 2000 / Math.max(1, words.length));

  return (
    <Tag ref={ref} className={`${className} ${visible ? 'kc-words-in' : ''}`} style={{ '--step': `${delay}ms` }}>
      {words.map((word, index) => (
        <Fragment key={index}>
          {index > 0 && ' '}
          <span className="kc-word" style={{ '--i': index }}>
            <span>{word}</span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}

/** Wajah yang ditempel di atas badan coretan; tanpa foto, digambar wajah tersenyum. */
export function Face({ src, alt, girl = false }) {
  const cutout = useCutout(src);

  if (src && cutout) {
    return <img src={src} alt={alt} className="kc-sticker-white h-full w-full object-contain object-bottom" />;
  }
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className="h-full w-full rounded-[50%/46%_46%_54%_54%] border-4 border-white object-cover object-[50%_20%]"
      />
    );
  }
  return (
    <svg viewBox="0 0 112 136" aria-hidden="true" className="kc-sticker-white h-full w-full" stroke="#74101d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {girl && <path d="M14 126C2 96 2 14 56 8C110 14 110 96 98 126C86 132 76 126 74 116H38C36 126 26 132 14 126Z" fill="#74101d" />}
      {!girl && <path d="M10 76C6 68 14 62 18 70V84C14 86 11 82 10 76ZM102 76C106 68 98 62 94 70V84C98 86 101 82 102 76Z" fill="#f4deb1" />}
      <path d="M18 60C18 104 36 128 56 128C76 128 94 104 94 60C94 34 76 22 56 22C36 22 18 34 18 60Z" fill="#f4deb1" />
      <path
        d={girl ? 'M17 66C22 50 36 44 44 32C58 46 82 46 95 66C98 30 78 14 56 14C34 14 14 30 17 66Z' : 'M16 64C22 54 24 46 28 42C48 50 74 46 84 40C88 48 90 56 96 64C102 26 82 8 56 8C30 8 10 26 16 64Z'}
        fill="#74101d"
      />
      <path d="M38 74V79M74 74V79" strokeWidth="6" />
      <path d="M42 98C50 108 62 108 70 98" fill="none" strokeWidth="3" />
      <path d="M28 92H35M77 92H84" stroke="#9b2027" strokeOpacity="0.45" strokeWidth="5" />
    </svg>
  );
}
