/**
 * Gambar QR tamu + kode + tombol simpan. Dipakai di bagian QR tiap desain;
 * warna dan bingkai diatur desain lewat props.
 */
export default function GuestQrCode({
  qr,
  className = '',
  frameClassName = 'rounded-2xl border border-black/10 shadow-lg',
  codeClassName = '',
  buttonClassName = '',
}) {
  const { code, name, src, failed, fileName } = qr;

  return (
    <div className={className}>
      <div className={`mx-auto aspect-square w-full max-w-[15rem] overflow-hidden bg-white p-2 ${frameClassName}`}>
        {src ? (
          <img
            src={src}
            alt={`QR code undangan${name ? ` untuk ${name}` : ''}, kode ${code}`}
            className="h-full w-full [image-rendering:pixelated]"
          />
        ) : (
          <p role="status" className="flex h-full items-center justify-center px-4 text-center text-sm text-neutral-500">
            {failed ? 'QR gagal dibuat. Muat ulang halaman.' : 'Membuat QR…'}
          </p>
        )}
      </div>
      <p className={`mt-3 font-mono text-sm tracking-[0.25em] ${codeClassName}`}>{code}</p>
      {src && (
        <a href={src} download={fileName} className={`mt-4 inline-flex ${buttonClassName}`}>
          Simpan QR
        </a>
      )}
    </div>
  );
}
