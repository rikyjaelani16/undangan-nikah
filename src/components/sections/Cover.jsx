import { useContent } from '../../context/content';
import { formatLongDate } from '../../lib/date';
import { Divider, FloralCorner } from '../ui/Ornaments';

export default function Cover({ guest, opened, onOpen }) {
  const data = useContent();
  const { wanita, pria } = data.mempelai;

  const handleOpen = () => {
    // Undangan selalu dimulai dari atas, termasuk setelah halaman dimuat ulang.
    window.scrollTo(0, 0);
    onOpen();
  };

  return (
    <section
      aria-label="Sampul undangan"
      {...(opened ? { inert: '' } : {})}
      className={`cover fixed inset-0 z-40 mx-auto w-full max-w-[440px] overflow-hidden bg-ink text-paper lg:mr-0 ${
        opened ? 'cover-open pointer-events-none' : ''
      }`}
    >
      <img
        src={data.foto_sampul}
        alt=""
        className="cover-photo absolute inset-0 h-full w-full object-cover lg:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/25 to-ink/95 lg:bg-olive lg:bg-none"
      />

      {/* Bingkai tipis ganda dan bunga di dua sudut yang berseberangan. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-3 border border-paper/40" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-5 border border-paper/15" />
      <div aria-hidden="true" className="cover-flora-top absolute -left-7 -top-7 w-[74%] max-w-[20rem]">
        <FloralCorner />
      </div>
      <div aria-hidden="true" className="cover-flora-bottom absolute -bottom-7 -right-7 w-[74%] max-w-[20rem]">
        <FloralCorner bottom />
      </div>

      <div className="cover-content relative h-full overflow-y-auto">
        <div className="flex min-h-full flex-col items-center justify-between gap-8 px-10 pb-[4.5rem] pt-20 text-center">
          <header className="flex flex-col items-center drop-shadow-[0_1px_8px_rgba(43,42,37,0.8)]">
            <p className="text-[11px] font-normal uppercase tracking-[0.3em]">
              Undangan Pernikahan
            </p>
            <h1 className="mt-5 break-words text-6xl font-medium leading-none">
              <span className="block">{wanita.panggilan}</span>
              <span className="my-1 block text-4xl font-normal italic">&amp;</span>
              <span className="block">{pria.panggilan}</span>
            </h1>
            <Divider className="mt-5 w-40 text-paper" />
            <p className="mt-4 text-sm tracking-[0.15em]">{formatLongDate(data.tanggal)}</p>
          </header>

          <div className="flex flex-col items-center drop-shadow-[0_1px_8px_rgba(43,42,37,0.9)]">
            <p className="text-xs tracking-[0.2em]">Kepada Yth.</p>
            <p className="mt-3 break-words border-y border-paper/40 px-6 py-2 font-display text-2xl leading-snug">
              {guest || 'Tamu Undangan'}
            </p>
            <button
              type="button"
              onClick={handleOpen}
              className="btn mt-6 bg-paper text-ink hover:bg-sand"
            >
              Buka Undangan
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
