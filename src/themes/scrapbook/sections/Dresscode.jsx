import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Script, Tape, Title } from '../ui';

export default function Dresscode() {
  const { busana } = useContent();
  const { keterangan, warna = [] } = busana ?? {};
  if (!keterangan && warna.length === 0) return null;

  // Tiap warna boleh berupa "#hex" atau { nama, kode }.
  const swatches = warna
    .map((item) => (typeof item === 'string' ? { code: item, name: item } : { code: item?.kode, name: item?.nama || item?.kode }))
    .filter((item) => item.code);

  return (
    <section aria-label="Dresscode" className="px-6 py-12 text-center">
      <Reveal>
        <div className="sb-crumpled relative rounded-[1.75rem] px-6 pb-9 pt-10">
          <Tape tone="stripe" className="-top-2.5 left-1/2 -translate-x-1/2 rotate-2" />
          <Script>Busana yang dikenakan</Script>
          <Title className="mt-1">Dresscode</Title>

          {swatches.length > 0 && (
            <ul className="mt-7 flex flex-wrap justify-center gap-4">
              {swatches.map(({ code, name }, index) => (
                <li key={index} className={index % 2 ? 'rotate-3' : '-rotate-3'}>
                  {/* Potongan kain bertepi bergerigi. */}
                  <span
                    title={name}
                    className="block h-14 w-12 rounded-md border-4 border-[#FFFDF9] shadow-[0_6px_12px_-6px_rgba(60,45,35,0.55)]"
                    style={{ backgroundColor: code }}
                  />
                  <span className="sr-only">{name}</span>
                </li>
              ))}
            </ul>
          )}
          {keterangan && <p className="mx-auto mt-6 max-w-[19rem] text-[0.95rem] leading-relaxed">{keterangan}</p>}
        </div>
      </Reveal>
    </section>
  );
}
