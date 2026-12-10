import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import QRCode from 'qrcode';

export function Img({ src, fallback = '/images/placeholder.png', alt = '', ...props }) {
  const [err, setErr] = useState(false);
  useEffect(() => setErr(false), [src]);
  return <img src={!src || err ? fallback : src} alt={alt} onError={() => setErr(true)} loading="lazy" {...props} />;
}

export function Spinner({ className = '' }) {
  return <div className={`h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-brand ${className}`} />;
}

export function FullLoader({ text }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-black text-muted">
      <Spinner />
      {text && <p className="text-sm">{text}</p>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        className={`max-h-[92vh] w-full overflow-auto rounded-t-2xl border border-white/10 bg-panel p-5 sm:rounded-2xl ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'} animate-zoomIn`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="rounded-full p-1 text-muted hover:bg-white/10 hover:text-white" aria-label="Tutup">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const ToastCtx = createContext(() => {});
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((text, kind = 'ok') => {
    const id = Math.random();
    setItems((x) => [...x, { id, text, kind }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4">
        {items.map((t) => (
          <div
            key={t.id}
            className={`animate-fadeUp rounded-lg px-4 py-2 text-sm shadow-xl ${t.kind === 'error' ? 'bg-red-700' : 'bg-neutral-800 ring-1 ring-white/10'}`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

export function QrImage({ value, size = 220, className = '', dark = '#000000', light = '#ffffff' }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!value) return;
    QRCode.toDataURL(value, { width: size * 2, margin: 1, errorCorrectionLevel: 'M', color: { dark, light } }).then(setUrl);
  }, [value, size, dark, light]);
  return url ? <img src={url} width={size} height={size} alt="QR code" className={className} /> : <div style={{ width: size, height: size }} className="animate-pulse rounded bg-white/10" />;
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    return true;
  }
}

export function CategoryChip({ category }) {
  if (!category) return <span className="chip bg-white/10 text-muted">Tanpa kategori</span>;
  return (
    <span className="chip" style={{ backgroundColor: `${category.color}26`, color: category.color }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: category.color }} />
      {category.name}
    </span>
  );
}
