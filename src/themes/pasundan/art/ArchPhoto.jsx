import { COLORS, curtainTile, faintCloudTile } from './patterns';

const FRAME_TILE = curtainTile('#E9C9A0', COLORS.maroon);
const EMPTY_TILE = faintCloudTile(COLORS.cream, 0.18);

/**
 * Foto berbingkai gapura dengan tepi batik marun. Tanpa foto, tampil inisial di atas sage bermotif.
 */
export default function ArchPhoto({ src, alt, initials = '', className = '', aspect = 'aspect-[3/4]' }) {
  return (
    <div
      className={`ps-arch relative p-[7px] shadow-[0_22px_40px_-24px_rgba(74,58,51,0.8)] ${className}`}
      style={{ backgroundImage: FRAME_TILE, backgroundSize: '120px 120px' }}
    >
      <div className="ps-arch overflow-hidden p-[3px]" style={{ background: '#C9A86A' }}>
        <div className={`ps-arch relative overflow-hidden ${aspect}`}>
          {src ? (
            <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center bg-[#6E8F6A]"
              style={{ backgroundImage: EMPTY_TILE }}
            >
              <span aria-hidden="true" className="ps-script -translate-x-[5%] translate-y-[6%] text-[clamp(3.5rem,18vw,5.5rem)] leading-none text-[#F8F1E4]">
                {initials}
              </span>
              <span className="sr-only">{alt}</span>
            </div>
          )}
          <div aria-hidden="true" className="ps-arch pointer-events-none absolute inset-[6px] border border-[#F8F1E4]/60" />
        </div>
      </div>
    </div>
  );
}
