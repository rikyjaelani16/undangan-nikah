import useCopy from '../../hooks/useCopy';
import { useContent } from '../../context/content';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import { FloralCorner } from '../ui/Ornaments';

function BankCard({ bank, nomor, atas_nama: atasNama }) {
  const { targetRef, status, copy } = useCopy();

  return (
    <li>
      <div className="depth relative overflow-hidden rounded-2xl bg-moss p-6 text-left text-paper shadow-lg">
        <FloralCorner className="absolute -right-2 -top-2 w-36 -scale-x-100" />

        <div className="relative">
          <p className="font-display text-2xl font-medium tracking-wide">{bank}</p>
          <span aria-hidden="true" className="mt-2 block h-px w-10 bg-paper/40" />
          <p
            ref={targetRef}
            className="mt-7 select-all break-all font-display text-3xl font-medium tracking-[0.12em]"
          >
            {nomor}
          </p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-paper/70">
            Atas nama
          </p>
          <p className="text-base">{atasNama}</p>
          <button
            type="button"
            onClick={() => copy(nomor, 'Nomor rekening')}
            className="btn-outline mt-6 border-paper/50 text-paper hover:border-paper hover:bg-paper hover:text-ink focus-visible:outline-paper"
            aria-label={`Salin nomor rekening ${bank} ${nomor}`}
          >
            Salin nomor
          </button>
        </div>
      </div>
      <p className="mt-2 min-h-[1.25rem] text-xs text-muted" aria-live="polite">
        {status}
      </p>
    </li>
  );
}

function GiftAddress({ penerima, alamat }) {
  const { targetRef, status, copy } = useCopy();

  return (
    <div className="mt-6">
      <div className="depth relative overflow-hidden rounded-t-full border border-line bg-paper px-6 pb-8 pt-14">
        <h3 className="text-2xl font-medium">Kirim Kado</h3>
        <span aria-hidden="true" className="mx-auto mt-4 block h-px w-10 bg-bronze/60" />
        <div ref={targetRef} className="mt-4">
          {penerima && <p className="text-base">{penerima}</p>}
          <p className="mt-1 text-sm leading-relaxed text-muted">{alamat}</p>
        </div>
        <button
          type="button"
          onClick={() => copy([penerima, alamat].filter(Boolean).join('\n'), 'Alamat')}
          className="btn-outline mt-6"
        >
          Salin alamat
        </button>
      </div>
      <p className="mt-2 min-h-[1.25rem] text-xs text-muted" aria-live="polite">
        {status}
      </p>
    </div>
  );
}

export default function Gift() {
  const data = useContent();
  const accounts = data.hadiah?.rekening ?? [];
  const kado = data.hadiah?.kado;

  if (accounts.length === 0 && !kado?.alamat) return null;

  return (
    <section className="section relative overflow-clip bg-sand">

      <Reveal className="relative">
        <SectionHeading
          eyebrow="Tanda Kasih"
          title="Hadiah"
          description={data.hadiah.pesan}
        />
      </Reveal>

      {accounts.length > 0 && (
        <Reveal>
          <ul className="space-y-2">
            {accounts.map((account, index) => (
              <BankCard key={index} {...account} />
            ))}
          </ul>
        </Reveal>
      )}

      {kado?.alamat && (
        <Reveal>
          <GiftAddress {...kado} />
        </Reveal>
      )}
    </section>
  );
}
