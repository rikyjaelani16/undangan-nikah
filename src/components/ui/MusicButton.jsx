export default function MusicButton({ isPlaying, onToggle, className = 'bottom-[max(1.25rem,env(safe-area-inset-bottom))]' }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
      className={`fixed ${className} right-[max(1.25rem,calc(50%-200px))] z-30 flex h-11 w-11 items-center justify-center rounded-full border border-line bg-paper/90 text-olive shadow-md backdrop-blur transition-colors hover:bg-olive hover:text-paper lg:right-5`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 18V5l11-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="17" cy="16" r="3" />
        {!isPlaying && <path d="M3 3l18 18" />}
      </svg>
    </button>
  );
}
