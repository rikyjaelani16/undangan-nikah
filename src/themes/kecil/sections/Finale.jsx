import { useState } from 'react';
import Lightbox from '../../../components/ui/Lightbox';
import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import useCountdown from '../../../hooks/useCountdown';
import { Heart, Rings, Toast } from '../art';
import { Words } from '../ui';

function Photos() {
  const { galeri: items = [], mempelai } = useContent();
  const [active, setActive] = useState(null);
  if (items.length === 0) return null;

  // "" adalah bingkai kosong; hanya entri berisi yang bisa diperbesar.
  const photos = items.filter(Boolean);
  const altText = (index) => `Foto ${index + 1} ${mempelai.pria.panggilan} dan ${mempelai.wanita.panggilan}`;

  const photo = (index, className) => {
    const src = items[index];
    if (!src) {
      return (
        <div className={`flex items-center justify-center bg-[#d9cfb6] ${className}`}>
          <Heart outline className="w-10 text-[var(--kc-red)]" />
        </div>
      );
    }
    const position = items.slice(0, index).filter(Boolean).length;
    return (
      <button type="button" onClick={() => setActive(position)} aria-label={`Perbesar ${altText(position)}`} className={`block ${className}`}>
        <img src={src} alt={altText(position)} loading="lazy" className="h-full w-full object-cover" />
      </button>
    );
  };

  return (
    <>
      <Reveal>
        {/* Tiga foto pertama: strip dua foto miring dan satu foto melintang di atasnya. */}
        <div className="relative mx-auto aspect-[430/405] w-full max-w-[25rem]">
          <div className="absolute left-[4%] top-[3%] flex h-[92%] w-[50%] -rotate-[8deg] flex-col gap-1 rounded-lg bg-white p-[2.5%]">
            {photo(0, 'min-h-0 w-full flex-1')}
            {items.length > 1 && photo(1, 'min-h-0 w-full flex-1')}
          </div>
          {items.length > 2 && (
            <div className="absolute left-[49%] top-[25%] h-[46%] w-[49%] rounded-md bg-white p-[2%]">{photo(2, 'h-full w-full')}</div>
          )}
          <Toast className="absolute right-0 top-[58%] w-[21%] text-[var(--kc-red)]" />
        </div>
      </Reveal>
      {items.length > 3 && (
        <ul className="mx-auto mt-8 grid w-full max-w-[24rem] grid-cols-2 gap-5">
          {items.slice(3).map((_, offset) => (
            <li key={offset}>
              <Reveal className={offset % 2 ? 'rotate-2' : '-rotate-2'}>
                <div className="aspect-[4/5] rounded-md bg-white p-2">{photo(offset + 3, 'h-full w-full')}</div>
              </Reveal>
            </li>
          ))}
        </ul>
      )}
      <Lightbox photos={photos} altText={altText} index={active} onChange={setActive} onClose={() => setActive(null)} />
    </>
  );
}

function Timer() {
  const countdown = useCountdown();
  if (!countdown) return null;

  const { upcoming, today, days, hours, minutes, seconds } = countdown;
  if (!upcoming) {
    return (
      <p className="mx-auto mt-6 max-w-[20rem] text-[1.3rem] leading-snug text-[var(--kc-red)]">
        {today ? 'Alhamdulillah, hari bahagia telah tiba!' : 'Alhamdulillah, acara telah berlangsung. Terima kasih atas doa dan restunya.'}
      </p>
    );
  }

  // Angka hari tiga digit butuh ukuran lebih kecil agar tetap satu baris.
  const size = days > 99 ? 'text-[clamp(2.1rem,11.3vw,3rem)]' : 'text-[clamp(2.5rem,13vw,3.4rem)]';
  const parts = [['DAYS', days], ['HOURS', hours], ['MINS', minutes], ['SECS', seconds]];
  return (
    // role="timer" tidak diumumkan tiap detik oleh pembaca layar.
    <div role="timer" className="mx-auto mt-6 flex w-fit font-['Open_Sans',system-ui,sans-serif] font-medium text-[var(--kc-red)]">
      {parts.map(([label, value], index) => (
        <div key={label} className="flex">
          {index > 0 && <span aria-hidden="true" className={`${size} leading-none`}>:</span>}
          <div>
            <span className={`${size} block tabular-nums leading-none`}>{String(value).padStart(2, '0')}</span>
            <span className="mt-2 block text-[0.9rem] font-normal text-[var(--kc-green)]">{label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Families() {
  const families = (useContent().turut_mengundang ?? []).filter(Boolean);
  if (families.length === 0) return null;

  return (
    <section className="px-7 py-14 text-center">
      <Words as="h2" className="kc-pen text-[2rem] leading-tight text-[var(--kc-red)]">Turut Mengundang</Words>
      <Reveal>
        <ul className="mt-4 space-y-1 break-words text-[1.15rem] leading-snug">
          {families.map((family, index) => (
            <li key={index}>{family}</li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

export default function Finale() {
  const { tampilkan } = useContent();

  return (
    <section className="kc-page !px-5 text-center">
      {tampilkan.galeri && <Photos />}
      <div className="relative mx-auto mt-14 w-fit">
        <Rings className="absolute -left-10 -top-3 w-[4.5rem] text-[var(--kc-red)]" />
        <Words as="h2" className="kc-marker relative max-w-[17rem] text-[1.9rem] leading-[1.05] !tracking-[0.05em]">
          We can&apos;t wait to celebrate with you
        </Words>
      </div>
      {tampilkan.hitung_mundur && <Timer />}
      <p className="mt-16 text-sm">Dibuat oleh Riky Dev</p>
    </section>
  );
}
