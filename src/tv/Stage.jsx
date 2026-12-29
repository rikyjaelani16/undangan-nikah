import { STATUS } from './shared';

/**
 * Panggung utama: lapisan sambutan umum (idle) dan kartu tamu yang bergantian memudar.
 * Tiap tema cukup memberi isi `idle` dan `welcome`; perpindahan diatur di sini.
 */
export function Stage({ stage, idle, welcome, className = '' }) {
  const { current, leaving, idleVisible } = stage;
  return (
    <main className={`relative flex-1 ${className}`}>
      {idle && (
        <div
          className="tv-layer absolute inset-0 flex items-center justify-center px-[5vw]"
          style={{ opacity: idleVisible ? 1 : 0 }}
          aria-hidden={!idleVisible}
        >
          {idle}
        </div>
      )}
      {current && (
        <div
          key={current.id}
          role="status"
          className="tv-layer absolute inset-0 flex items-center justify-center px-[5vw]"
          style={{ opacity: leaving ? 0 : 1 }}
        >
          {welcome}
        </div>
      )}
    </main>
  );
}

/** Titik status koneksi + jumlah tamu; warna teks diatur tema lewat className/style induk. */
export function ConnectionLine({ status, count, className = '', style }) {
  const state = STATUS[status] ?? STATUS.connecting;
  return (
    <p className={`flex items-center gap-[0.6vw] ${className}`} style={style} title={state.label}>
      <span
        className={`inline-block h-[0.55vw] w-[0.55vw] shrink-0 rounded-full ${status === 'connecting' ? 'tv-pulse' : ''}`}
        style={{ backgroundColor: state.color }}
      />
      {status !== 'live' ? (
        <span className="normal-case tracking-normal" style={{ color: state.color }}>
          {state.label}
        </span>
      ) : (
        count !== null && <span>{count} tamu hadir</span>
      )}
    </p>
  );
}
