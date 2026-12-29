import GuestQrCode from '../../../components/ui/GuestQrCode';
import Reveal from '../../../components/ui/Reveal';
import useGuestQr from '../../../hooks/useGuestQr';
import { BatikFrame, Heading } from '../art/Motifs';

export default function GuestQr() {
  const qr = useGuestQr();
  if (!qr) return null;

  return (
    <section id="qr" aria-label="QR code undangan" className="ps-paper px-6 py-16 text-center">
      <Reveal>
        <Heading eyebrow="Check-in Tamu">QR Undangan</Heading>
        <p className="mx-auto mt-4 max-w-[20rem] text-[1.05rem] leading-relaxed text-[#4A3A33]">
          Tunjukkan QR ini kepada penerima tamu saat tiba di lokasi acara.
        </p>
      </Reveal>
      <Reveal className="mt-8">
        <BatikFrame className="mx-auto max-w-[20rem]">
          {qr.name && <p className="ps-script mb-4 text-[2.1rem] leading-tight text-[#7A2E3A]">{qr.name}</p>}
          <GuestQrCode
            qr={qr}
            frameClassName="border border-[#C9A86A]"
            codeClassName="text-[#7A2E3A]"
            buttonClassName="ps-btn-outline"
          />
        </BatikFrame>
      </Reveal>
    </section>
  );
}
