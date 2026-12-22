// Komponen kecil bersama untuk halaman admin.

export function Card({ title, description, actions, children }) {
  return (
    <section className="border border-line bg-paper p-5 sm:p-6">
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-2xl font-medium leading-tight">{title}</h2>}
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

/** Label di atas input. Anak harus berupa input/textarea/select berkelas "admin-input". */
export function Field({ label, hint, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-sm text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

/** tone: "info" | "success" | "error" */
export function Notice({ tone = 'info', children }) {
  if (!children) return null;
  const color = {
    info: 'border-line bg-sand/60 text-ink',
    success: 'border-olive/40 bg-olive/10 text-olive',
    error: 'border-red-800/30 bg-red-50 text-red-800',
  }[tone];
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={`border px-4 py-3 text-sm ${color}`}>
      {children}
    </p>
  );
}
