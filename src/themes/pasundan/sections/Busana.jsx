import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { Heading } from '../art/Motifs';

export default function Busana() {
  const { busana } = useContent();
  const { keterangan, warna = [] } = busana ?? {};
  if (!keterangan && warna.length === 0) return null;

  // Tiap warna boleh berupa "#hex" atau { nama, kode }.
  const swatches = warna.map((item) =>
    typeof item === 'string' ? { code: item, name: item } : { code: item.kode, name: item.nama || item.kode }
  );

  return (
    <section aria-label="Busana" className="ps-paper px-7 pb-16 pt-4 text-center">
      <Reveal>
        <Heading eyebrow="Dress Code">Busana</Heading>
        {keterangan && <p className="mx-auto mt-5 max-w-[21rem] text-[1.08rem] leading-relaxed">{keterangan}</p>}
        {swatches.length > 0 && (
          <ul className="mt-7 flex flex-wrap justify-center gap-4">
            {swatches.map(({ code, name }, index) => (
              <li key={index} className="flex flex-col items-center">
                <span
                  title={name}
                  className="block h-14 w-11 rounded-t-full border-[3px] border-[#FBF7EE] shadow-[0_0_0_1px_#C9A86A,0_10px_18px_-10px_rgba(74,58,51,0.8)]"
                  style={{ backgroundColor: code }}
                />
                <span className="sr-only">{name}</span>
              </li>
            ))}
          </ul>
        )}
      </Reveal>
    </section>
  );
}
