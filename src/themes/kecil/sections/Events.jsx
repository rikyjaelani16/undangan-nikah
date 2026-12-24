import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { formatLongDate } from '../../../lib/date';
import { Candelabra, DiningTable, Rings } from '../art';
import { Words } from '../ui';

export function Venue() {
  const { lokasi = {} } = useContent();
  if (!lokasi.nama && !lokasi.alamat) return null;

  return (
    <section className="kc-page text-center">
      <Words as="h2" className="kc-pen text-[3.2rem] leading-tight text-[var(--kc-red)]">Venue</Words>
      <address className="mx-auto mt-5 max-w-[23rem] not-italic leading-relaxed tracking-[0.04em]">
        {lokasi.nama && <Words>{lokasi.nama}</Words>}
        {lokasi.alamat && <Words>{lokasi.alamat}</Words>}
      </address>
      {lokasi.maps_url && (
        <>
          <Words className="mt-6 tracking-[0.04em] text-[var(--kc-red)]">klik untuk info detail lokasi</Words>
          <a
            href={lokasi.maps_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Buka lokasi di Google Maps"
            className="mx-auto mt-2 inline-flex min-h-[44px] items-center rounded-2xl bg-[var(--kc-forest)] px-4 text-[1.35rem] tracking-wide text-white"
          >
            Gmaps
          </a>
        </>
      )}
      <Reveal>
        <DiningTable className="mx-auto mt-8 w-full max-w-[21.5rem]" />
      </Reveal>
    </section>
  );
}

function Dresscode() {
  const { busana, tampilkan } = useContent();
  const { keterangan, warna = [] } = busana ?? {};
  if (!tampilkan.busana || (!keterangan && warna.length === 0)) return null;

  return (
    <Reveal className="mt-14 text-center">
      <h3 className="text-[1.35rem] text-[var(--kc-red)]">#Dresscode</h3>
      {keterangan && <p className="mx-auto mt-2 max-w-[21rem] leading-relaxed">{keterangan}</p>}
      <ul className="mt-3 flex flex-wrap justify-center gap-2.5">
        {warna.map((item, index) => {
          // Tiap warna boleh berupa "#hex" atau { nama, kode }.
          const code = typeof item === 'string' ? item : item.kode;
          const name = typeof item === 'string' ? item : item.nama || item.kode;
          return (
            <li key={index}>
              <span title={name} className="block h-8 w-8 rounded-full border-2 border-white" style={{ backgroundColor: code }} />
              <span className="sr-only">{name}</span>
            </li>
          );
        })}
      </ul>
    </Reveal>
  );
}

export function Timeline() {
  const { acara = [], zona_waktu: zone, tanggal } = useContent();
  if (acara.length === 0) return null;
  // Tanggal ditulis hanya bila ada acara di hari lain; selebihnya sudah ada di kalender.
  const dated = acara.some((event) => event.tanggal && event.tanggal !== (acara[0].tanggal || tanggal));

  return (
    <section className="kc-page !px-5">
      <Words as="h2" className="kc-marker text-center text-[2.7rem] leading-tight text-[var(--kc-red)]">Timeline</Words>
      <ol className="mx-auto mt-10 w-full max-w-[23rem] space-y-6">
        {acara.map((event, index) => {
          const left = index % 2 === 0;
          return (
            <li key={index} className="grid grid-cols-[5.5rem_1fr_5.5rem] items-center">
              <Reveal className={left ? '' : 'col-start-3 row-start-1'}>
                {left ? (
                  <Rings className="w-[5.25rem] text-[var(--kc-red)]" />
                ) : (
                  <Candelabra className="ml-auto w-[5.25rem] text-[var(--kc-red)]" />
                )}
              </Reveal>
              <div className="col-start-2 row-start-1 min-w-0 text-center text-[1.5rem] leading-snug">
                {event.mulai && <Words>{[event.mulai, zone?.label].filter(Boolean).join(' ')}</Words>}
                <Words as="h3">{event.nama}</Words>
                <p className="text-[1rem]">
                  {event.selesai ? `sampai ${event.selesai}` : 'sampai selesai'}
                  {dated && event.tanggal && <span className="block">{formatLongDate(event.tanggal)}</span>}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
      <Dresscode />
    </section>
  );
}
