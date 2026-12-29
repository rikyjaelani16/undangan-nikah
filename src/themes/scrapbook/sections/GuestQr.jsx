import GuestQrCode from '../../../components/ui/GuestQrCode';
import Reveal from '../../../components/ui/Reveal';
import useGuestQr from '../../../hooks/useGuestQr';
import { BUTTON_OUTLINE, Script, Tape, Title } from '../ui';

export default function GuestQr() {
  const qr = useGuestQr();
  if (!qr) return null;

  return (
    <section id="qr" aria-label="QR code undangan" className="px-6 py-12 text-center">
      <Reveal>
        <div className="sb-crumpled relative rounded-[1.75rem] px-6 pb-9 pt-10">
          <Tape className="-top-2.5 left-1/2 -translate-x-1/2 -rotate-2" />
          <Script>Tunjukkan saat datang</Script>
          <Title className="mt-1">QR Undangan</Title>
          <p className="mx-auto mt-3 max-w-[19rem] text-[0.95rem] leading-relaxed">
            Tunjukkan QR ini kepada penerima tamu saat tiba di lokasi acara.
          </p>
          <div className="relative mx-auto mt-6 max-w-[16.5rem] rotate-1 bg-[#FFFDF9] p-3 pb-4 shadow-[0_10px_22px_-12px_rgba(60,45,35,0.6)]">
            <Tape tone="stripe" className="-right-3 -top-2 rotate-[35deg]" />
            <GuestQrCode
              qr={qr}
              frameClassName=""
              codeClassName="text-[#6B5E57]"
              buttonClassName={BUTTON_OUTLINE}
            />
            {qr.name && <Script className="mt-2">{qr.name}</Script>}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
