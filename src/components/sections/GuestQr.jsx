import useGuestQr from '../../hooks/useGuestQr';
import GuestQrCode from '../ui/GuestQrCode';
import Reveal from '../ui/Reveal';
import SectionHeading from '../ui/SectionHeading';

export default function GuestQr() {
  const qr = useGuestQr();
  if (!qr) return null;

  return (
    <section id="qr" aria-label="QR code undangan" className="section bg-sand/40">
      <Reveal>
        <SectionHeading
          eyebrow="Check-in tamu"
          title="QR Code Undangan"
          description="Tunjukkan QR ini kepada penerima tamu saat tiba di lokasi acara."
        />
        <div className="card mx-auto max-w-xs px-6 py-8">
          {qr.name && <p className="mb-5 font-display text-2xl leading-tight text-ink">{qr.name}</p>}
          <GuestQrCode
            qr={qr}
            frameClassName="rounded-xl border border-line"
            codeClassName="text-muted"
            buttonClassName="btn-outline"
          />
        </div>
      </Reveal>
    </section>
  );
}
