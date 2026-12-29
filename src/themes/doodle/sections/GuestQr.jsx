import GuestQrCode from '../../../components/ui/GuestQrCode';
import Reveal from '../../../components/ui/Reveal';
import useGuestQr from '../../../hooks/useGuestQr';
import { Title } from '../art';

export default function GuestQr() {
  const qr = useGuestQr();
  if (!qr) return null;

  return (
    <section id="qr" aria-label="QR code undangan" className="px-7 pt-16 text-center">
      <Reveal>
        <Title>QR Undangan</Title>
        <p className="mx-auto mt-3 max-w-[20rem] text-[0.95rem] leading-snug tracking-[0.03em] text-zaitun">
          Tunjukkan QR ini kepada penerima tamu saat tiba di lokasi acara.
        </p>
      </Reveal>
      <Reveal className="mt-7">
        <div className="mx-auto max-w-[18rem] -rotate-1 rounded-[1.5rem] border-2 border-dashed border-marun/60 bg-white/70 px-6 py-7">
          {qr.name && <p className="mb-4 text-[1.35rem] font-bold leading-tight text-marun">{qr.name}</p>}
          <GuestQrCode
            qr={qr}
            frameClassName="rounded-xl border-2 border-marun/70"
            codeClassName="text-zaitun"
            buttonClassName="d-btn-outline"
          />
        </div>
      </Reveal>
    </section>
  );
}
