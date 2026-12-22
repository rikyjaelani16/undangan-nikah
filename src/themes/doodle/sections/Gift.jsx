import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import useCopy from '../../../hooks/useCopy';
import { Title } from '../art';
import { CopyIcon, GiftDoodle } from './art-d';

function Status({ children }) {
  return (
    <p className="mt-1 min-h-[1.25rem] text-sm tracking-wide text-zaitun" aria-live="polite">
      {children}
    </p>
  );
}

function Account({ bank, nomor, atas_nama: atasNama }) {
  const { targetRef, status, copy } = useCopy();

  return (
    <li className="mx-2">
      <div className="d-wavy">
        <p className="break-words text-base font-bold uppercase tracking-[0.22em] text-marun/60">{bank}</p>
        <p ref={targetRef} className="mt-2 select-all break-all text-[1.45rem] font-bold leading-tight tracking-[0.2em] text-marun">
          {nomor}
        </p>
        <p className="mt-2 break-words text-base tracking-wide">
          a.n <span className="uppercase">{atasNama}</span>
        </p>
        <button
          type="button"
          onClick={() => copy(nomor, 'Nomor rekening')}
          aria-label={`Salin nomor rekening ${bank} ${nomor}`}
          className="d-btn-olive mt-3 !px-5 text-[0.95rem]"
        >
          <CopyIcon className="h-4 w-4" />
          Copy Number
        </button>
      </div>
      <Status>{status}</Status>
    </li>
  );
}

function Address({ penerima, alamat }) {
  const { targetRef, status, copy } = useCopy();

  return (
    <div className="mt-8 border-t-[1.5px] border-[#2b2a25]/10 pt-10">
      <h3 className="text-xl font-bold uppercase tracking-[0.2em] text-marun/60">Mailing Address</h3>
      <div ref={targetRef} className="mt-3 break-words text-base leading-snug tracking-wide">
        {penerima && <p className="font-bold">{penerima}</p>}
        <p className="mt-1 whitespace-pre-line">{alamat}</p>
      </div>
      <button
        type="button"
        onClick={() => copy([penerima, alamat].filter(Boolean).join('\n'), 'Alamat')}
        aria-label="Salin alamat pengiriman kado"
        className="d-btn-outline mt-4 !px-5 text-[0.95rem]"
      >
        <CopyIcon className="h-4 w-4" />
        Copy Address
      </button>
      <Status>{status}</Status>
    </div>
  );
}

export default function Gift() {
  const { hadiah } = useContent();
  const accounts = hadiah?.rekening ?? [];
  const kado = hadiah?.kado;

  if (accounts.length === 0 && !kado?.alamat) return null;

  return (
    <section className="px-6 py-14 text-center">
      <Reveal>
        <GiftDoodle className="mx-auto h-24 w-24 text-zaitun/70" />
        <Title className="mt-6">Wedding Gift</Title>
        {hadiah.pesan && (
          <p className="mx-auto mt-5 max-w-[20rem] text-base leading-7 tracking-wide">{hadiah.pesan}</p>
        )}
      </Reveal>

      {accounts.length > 0 && (
        <Reveal>
          <ul className="mt-8 space-y-6">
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
