import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import useCopy from '../../../hooks/useCopy';
import { BankIcon, RibbonCandles } from '../art';
import { Words } from '../ui';

function Stamp({ title, copyText, copyLabel, buttonLabel, icon, children }) {
  const { targetRef, status, copy } = useCopy();

  return (
    <li>
      <div className="relative -rotate-[4deg]">
        <div className="kc-stamp p-[1.6rem]">
          <div className="flex min-h-[9rem] items-start gap-3 bg-[var(--kc-stamp)] px-3 pb-6 pt-5">
            {icon && <BankIcon className="mt-2 w-12 shrink-0 text-[var(--kc-red)]" />}
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="min-w-0 break-words text-[1.4rem] leading-tight text-[var(--kc-red)]">{title}</h3>
                <button
                  type="button"
                  onClick={() => copy(copyText, copyLabel)}
                  aria-label={buttonLabel}
                  className="relative inline-flex h-8 shrink-0 items-center gap-1 rounded-sm bg-[var(--kc-green)] px-2 text-base text-white after:absolute after:-inset-2"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                    <path d="M7 7V3h14v14h-4M3 7h14v14H3z" />
                  </svg>
                  Copy
                </button>
              </div>
              <div ref={targetRef}>{children}</div>
            </div>
          </div>
        </div>
        <RibbonCandles className="absolute -bottom-4 right-2 w-[4.25rem] text-[var(--kc-red)] opacity-70" />
      </div>
      <p aria-live="polite" className="mt-4 min-h-[1.5rem] text-center text-base">{status}</p>
    </li>
  );
}

export default function Gifts() {
  const { hadiah } = useContent();
  const accounts = hadiah?.rekening ?? [];
  const kado = hadiah?.kado;
  if (accounts.length === 0 && !kado?.alamat) return null;

  return (
    <section className="kc-page !px-5">
      <Words as="h2" className="kc-marker text-center text-[clamp(1.9rem,9.6vw,2.4rem)] leading-tight text-[var(--kc-red)]">A Few Notes from Us</Words>
      <Words className="mx-auto mt-8 w-full max-w-[23rem] text-[1.6rem]">#Gifts</Words>
      {hadiah.pesan && (
        <Words className="mx-auto mt-5 max-w-[24rem] text-center text-[1.2rem] leading-[1.7] text-[var(--kc-red)]">{hadiah.pesan}</Words>
      )}
      <Reveal>
        <ul className="mx-auto mt-10 max-w-[23rem] space-y-6">
          {accounts.map(({ bank, nomor, atas_nama: owner }, index) => (
            <Stamp
              key={index}
              icon
              title={bank}
              copyText={nomor}
              copyLabel="Nomor rekening"
              buttonLabel={`Salin nomor rekening ${bank} ${nomor}`}
            >
              <p className="break-all text-[1.2rem] leading-tight tracking-wider text-[var(--kc-red)]">{nomor}</p>
              <p className="mt-3 text-[1.05rem] leading-tight">Account Name :</p>
              <p className="break-words pr-12 text-[1.15rem] leading-tight">{owner}</p>
            </Stamp>
          ))}
          {kado?.alamat && (
            <Stamp
              title="Kirim Kado"
              copyText={[kado.penerima, kado.alamat].filter(Boolean).join('\n')}
              copyLabel="Alamat"
              buttonLabel="Salin alamat pengiriman kado"
            >
              {kado.penerima && <p className="mt-1 break-words text-[1.15rem] leading-tight">{kado.penerima}</p>}
              <p className="mt-1 whitespace-pre-line break-words pr-14 leading-snug">{kado.alamat}</p>
            </Stamp>
          )}
        </ul>
      </Reveal>
    </section>
  );
}
