import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import useCopy from '../../../hooks/useCopy';
import { BatikFrame, Heading, Icon } from '../art/Motifs';
import { COLORS, curtainTile } from '../art/patterns';

const CARD_TILE = curtainTile('#8E4350', COLORS.maroon);

function Status({ children, light = false }) {
  return (
    <p className={`mt-2 min-h-[1.25rem] font-sans text-[0.8rem] tracking-wide ${light ? 'text-[#F3E6D0]' : 'text-[#4F6B4C]'}`} aria-live="polite">
      {children}
    </p>
  );
}

function Account({ bank, nomor, atas_nama: atasNama }) {
  const { targetRef, status, copy } = useCopy();

  return (
    <li
      className="relative overflow-hidden rounded-[1.1rem] px-6 pb-5 pt-7 text-left text-[#F8F1E4] shadow-[0_22px_40px_-24px_rgba(74,58,51,0.9)]"
      style={{ backgroundImage: CARD_TILE, backgroundSize: '150px 150px' }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-[0.8rem] border border-[#E9C9A0]/50" />
      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <p className="break-words font-sans text-[0.8rem] font-medium uppercase tracking-[0.28em] text-[#E9D7B8]">{bank}</p>
          <span aria-hidden="true" className="h-7 w-10 shrink-0 rounded-md bg-gradient-to-br from-[#E9C9A0] to-[#B08C52] shadow-inner" />
        </div>
        <p ref={targetRef} className="mt-5 select-all break-all font-display text-[1.75rem] font-medium leading-tight tracking-[0.14em]">
          {nomor}
        </p>
        <p className="mt-1 break-words text-[1.05rem] text-[#F3E6D0]">
          a.n. <span className="uppercase tracking-wide">{atasNama}</span>
        </p>
        <button
          type="button"
          onClick={() => copy(nomor, 'Nomor rekening')}
          aria-label={`Salin nomor rekening ${bank} ${nomor}`}
          className="ps-btn-outline mt-4 !min-h-[40px] !px-4"
        >
          <Icon name="copy" />
          Salin Nomor
        </button>
        <Status light>{status}</Status>
      </div>
    </li>
  );
}

function Address({ penerima, alamat }) {
  const { targetRef, status, copy } = useCopy();

  return (
    <BatikFrame className="mt-10 text-center">
      <Icon name="gift" className="mx-auto h-7 w-7 text-[#7A2E3A]" />
      <h3 className="ps-script mt-2 text-[2.2rem] leading-tight text-[#7A2E3A]">Kirim Kado</h3>
      <div ref={targetRef} className="mt-3 break-words text-[1.08rem] leading-snug">
        {penerima && <p className="font-semibold">{penerima}</p>}
        <p className="mt-1 whitespace-pre-line">{alamat}</p>
      </div>
      <button
        type="button"
        onClick={() => copy([penerima, alamat].filter(Boolean).join('\n'), 'Alamat')}
        aria-label="Salin alamat pengiriman kado"
        className="ps-btn-outline mt-5"
      >
        <Icon name="copy" />
        Salin Alamat
      </button>
      <Status>{status}</Status>
    </BatikFrame>
  );
}

export default function Gift() {
  const { hadiah } = useContent();
  const accounts = (hadiah?.rekening ?? []).filter((account) => account?.nomor);
  const kado = hadiah?.kado;

  if (accounts.length === 0 && !kado?.alamat) return null;

  return (
    <section className="ps-paper px-7 py-16 text-center">
      <Reveal>
        <Heading eyebrow="Hadiah">Tanda Kasih</Heading>
        {hadiah.pesan && <p className="mx-auto mt-5 max-w-[21rem] text-[1.08rem] leading-relaxed">{hadiah.pesan}</p>}
      </Reveal>

      {accounts.length > 0 && (
        <Reveal>
          <ul className="mt-9 space-y-5">
            {accounts.map((account, index) => (
              <Account key={index} {...account} />
            ))}
          </ul>
        </Reveal>
      )}

      {kado?.alamat && (
        <Reveal>
          <Address {...kado} />
        </Reveal>
      )}
    </section>
  );
}
