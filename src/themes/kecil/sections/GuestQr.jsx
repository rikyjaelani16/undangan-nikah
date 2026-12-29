import GuestQrCode from '../../../components/ui/GuestQrCode';
import Reveal from '../../../components/ui/Reveal';
import useGuestQr from '../../../hooks/useGuestQr';
import { Heart } from '../art';
import { Words } from '../ui';

export default function GuestQr() {
  const qr = useGuestQr();
  if (!qr) return null;

  return (
    <section id="qr" aria-label="QR code undangan" className="kc-page text-center">
      <Words as="h2" className="kc-pen text-[3rem] leading-tight text-[var(--kc-red)]">QR Undangan</Words>
      <Words className="mx-auto mt-4 max-w-[22rem] leading-relaxed tracking-[0.04em]">
        Tunjukkan QR ini ke penerima tamu saat datang ya!
      </Words>
      <Reveal className="mt-8">
        <div className="relative mx-auto max-w-[17rem] -rotate-2 rounded-2xl border-2 border-dashed border-[var(--kc-red)] bg-white px-5 pb-6 pt-5 shadow-[0_10px_24px_-14px_rgba(0,0,0,0.45)]">
          <Heart className="absolute -right-4 -top-4 w-10 rotate-12" />
          <Heart outline className="absolute -bottom-3 -left-4 w-8 -rotate-12" />
          {qr.name && <p className="kc-script mb-3 text-[1.8rem] leading-tight text-[var(--kc-red)]">{qr.name}</p>}
          <GuestQrCode
            qr={qr}
            frameClassName="rounded-xl border-2 border-[var(--kc-forest)]"
            codeClassName="text-[var(--kc-forest)]"
            buttonClassName="kc-btn"
          />
        </div>
      </Reveal>
    </section>
  );
}
