import { useState } from 'react';
import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import useCopy from '../../../hooks/useCopy';
import { CopyIcon, Envelope, GiftIcon } from '../art';
import { BUTTON, BUTTON_OUTLINE, Script, Tape, Title } from '../ui';

function Status({ children }) {
  return (
    <p className="mt-1 min-h-[1.25rem] text-sm text-[#7A5539]" aria-live="polite">
      {children}
    </p>
  );
}

function Account({ bank, nomor, atas_nama: atasNama, index }) {
  const { targetRef, status, copy } = useCopy();

  return (
    <li>
      <div className="sb-crumpled relative rounded-[1.4rem] px-5 pb-6 pt-7 text-center">
        <Tape tone={index % 2 ? 'dot' : 'kraft'} className={`-top-2.5 ${index % 2 ? 'left-6 -rotate-6' : 'right-6 rotate-6'}`} />
        <p className="sb-brush break-words text-[1.9rem] leading-none text-[#2B2522]">{bank}</p>
        <p ref={targetRef} className="mt-3 select-all break-all text-[1.35rem] font-medium tabular-nums tracking-[0.12em] text-[#5A4A42]">
          {nomor}
        </p>
        {atasNama && <p className="mt-1 break-words text-[0.95rem]">a.n. {atasNama}</p>}
        <button
          type="button"
          onClick={() => copy(nomor, 'Nomor rekening')}
          aria-label={`Salin nomor rekening ${bank} ${nomor}`}
          className={`${BUTTON_OUTLINE} mt-4`}
        >
          <CopyIcon className="h-4 w-4" />
          Salin Nomor
        </button>
        <Status>{status}</Status>
      </div>
    </li>
  );
}

function Address({ penerima, alamat }) {
  const { targetRef, status, copy } = useCopy();

  return (
    <div className="relative mt-6 rounded-[1.4rem] bg-[#FFFDF9]/90 px-5 pb-6 pt-7 text-center shadow-[0_14px_26px_-18px_rgba(60,45,35,0.6)]">
      <Tape tone="stripe" className="-top-2.5 left-1/2 -translate-x-1/2 -rotate-2" />
      <GiftIcon className="mx-auto h-7 w-7 text-[#8A5F42]" />
      <h3 className="sb-brush mt-2 text-[1.75rem] leading-none text-[#2B2522]">Kirim Kado</h3>
      <div ref={targetRef} className="mt-3 break-words text-[0.95rem] leading-relaxed">
        {penerima && <p className="font-medium text-[#5A4A42]">{penerima}</p>}
        <p className="whitespace-pre-line">{alamat}</p>
      </div>
      <button
        type="button"
        onClick={() => copy([penerima, alamat].filter(Boolean).join('\n'), 'Alamat')}
        aria-label="Salin alamat pengiriman kado"
        className={`${BUTTON_OUTLINE} mt-4`}
      >
        <CopyIcon className="h-4 w-4" />
        Salin Alamat
      </button>
      <Status>{status}</Status>
    </div>
  );
}

export default function Gift() {
  const { hadiah } = useContent();
  const [open, setOpen] = useState(false);
  const accounts = (hadiah?.rekening ?? []).filter((account) => account?.nomor);
  const kado = hadiah?.kado;

  if (accounts.length === 0 && !kado?.alamat) return null;

  return (
    <section id="hadiah" className="px-6 py-12 text-center">
      <Reveal>
        <Envelope className="sb-float mx-auto w-32" />
        <Title className="mt-4">Hadiah Pernikahan</Title>
        <Script className="mx-auto mt-3 max-w-[20rem] !text-[1.25rem]">
          {hadiah.pesan ||
            'Jika memberi adalah bentuk tanda kasih Anda, fitur ini dapat memudahkan Anda.'}
        </Script>

        <button
          type="button"
          aria-expanded={open}
          aria-controls="hadiah-isi"
          onClick={() => setOpen((value) => !value)}
          className={`${BUTTON} mt-6`}
        >
          <GiftIcon className="h-5 w-5" />
          {open ? 'Tutup Hadiah' : 'Kirim Hadiah'}
        </button>
      </Reveal>

      <div id="hadiah-isi" hidden={!open} className="mt-9 text-left">
        {accounts.length > 0 && (
          <ul className="space-y-8">
            {accounts.map((account, index) => (
              <Account key={index} index={index} {...account} />
            ))}
          </ul>
        )}
        {kado?.alamat && <Address {...kado} />}
      </div>
    </section>
  );
}
