import { useEffect, useRef } from 'react';

const controlClass =
  'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-paper/30 px-5 text-sm tracking-wide text-paper transition-colors hover:bg-paper hover:text-ink';

export default function Lightbox({ photos, altText, index, onChange, onClose }) {
  const dialogRef = useRef(null);
  const isOpen = index !== null;

  useEffect(() => {
    if (!isOpen) return undefined;

    const dialog = dialogRef.current;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    dialog.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const step = (delta) =>
    onChange((index + delta + photos.length) % photos.length);

  const handleKeyDown = (event) => {
    if (photos.length < 2) return;
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label="Tampilan foto"
      onClose={onClose}
      onKeyDown={handleKeyDown}
      className="m-0 h-full max-h-none w-full max-w-none bg-ink p-0 text-paper"
    >
      {isOpen && (
        <div className="flex h-full flex-col gap-4 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm tracking-[0.2em]" aria-live="polite">
              {photos.length > 1 && `${index + 1} / ${photos.length}`}
            </p>
            <button type="button" className={controlClass} onClick={onClose}>
              Tutup
            </button>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center">
            <img
              src={photos[index]}
              alt={altText(index)}
              className="max-h-full max-w-full object-contain"
            />
          </div>

          {photos.length > 1 && (
            <div className="flex justify-center gap-4">
              <button type="button" className={controlClass} onClick={() => step(-1)}>
                Sebelumnya
              </button>
              <button type="button" className={controlClass} onClick={() => step(1)}>
                Berikutnya
              </button>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
