import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { buildIcs, downloadIcs } from '../../../lib/calendar';
import { formatLongDate } from '../../../lib/date';
import { Squiggle, Title } from '../art';
import { Bouquet, Clock, Pin } from './art-c';

const slug = (text = 'acara') =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'acara';

const formatTime = ({ mulai, selesai }, zone) =>
  mulai ? [`${mulai} - ${selesai || 'selesai'}`, zone].filter(Boolean).join(' ') : '';

function Dresscode() {
  const { busana, tampilkan } = useContent();
  const { keterangan, warna = [] } = busana ?? {};
  if (!tampilkan.busana || (!keterangan && warna.length === 0)) return null;

  // Tiap warna boleh berupa "#hex" atau { nama, kode }.
  const swatches = warna.map((item) =>
    typeof item === 'string' ? { code: item, name: item } : { code: item.kode, name: item.nama || item.kode }
  );

  return (
    <div className="mt-6 border-t border-ink/15 pt-5">
      <p className="text-sm font-bold uppercase tracking-[0.12em] text-marun">Dresscode</p>
      {swatches.length > 0 && (
        <ul className="mt-3 flex flex-wrap justify-center gap-2.5">
          {swatches.map(({ code, name }, index) => (
            <li key={index}>
              <span
                title={name}
                className="block h-7 w-7 rounded-full border-2 border-white shadow-[0_1px_4px_rgba(43,42,37,0.35)]"
                style={{ backgroundColor: code }}
              />
              <span className="sr-only">{name}</span>
            </li>
          ))}
        </ul>
      )}
      {keterangan && <p className="mt-3 text-[0.95rem] leading-snug">{keterangan}</p>}
    </div>
  );
}

function EventCard({ event }) {
  const { lokasi: venue = {}, zona_waktu: zone = {}, mempelai } = useContent();
  const couple = [mempelai.wanita.panggilan, mempelai.pria.panggilan].filter(Boolean).join(' & ');
  const ics = buildIcs({ event, offset: zone.offset, location: venue, couple });
  const time = formatTime(event, zone.label);

  return (
    <article className="d-ticket break-words text-center tracking-[0.04em]">
      <h3 className="text-[1.6rem] font-bold leading-tight tracking-[0.08em] text-marun">{event.nama}</h3>
      {event.tanggal && (
        <time dateTime={event.tanggal} className="mt-5 block text-[1.05rem] leading-snug">
          {formatLongDate(event.tanggal)}
        </time>
      )}

      {(venue.nama || venue.alamat) && (
        <>
          <Pin className="mx-auto mt-6 h-6 w-6 text-marun" />
          {venue.nama && <p className="mt-3 text-[1.05rem] font-bold leading-snug">{venue.nama}</p>}
          {venue.alamat && (
            <address className="mt-2 text-base not-italic leading-normal">{venue.alamat}</address>
          )}
        </>
      )}

      {time && (
        <>
          <Clock className="mx-auto mt-5 h-6 w-6 text-marun" />
          <p className="mt-2 whitespace-nowrap text-base tracking-[0.08em] text-marun">{time}</p>
        </>
      )}

      <Dresscode />

      <div className="mt-6 flex flex-col items-center gap-2.5">
        {venue.maps_url && (
          <a
            href={venue.maps_url}
            target="_blank"
            rel="noopener noreferrer"
            className="d-btn-olive !px-6 !text-base"
          >
            View Location
          </a>
        )}
        {ics && (
          <button
            type="button"
            className="d-btn-outline !px-5 !text-base"
            aria-label={`Add to Calendar: ${event.nama || 'acara'}`}
            onClick={() => downloadIcs(ics, `${slug(event.nama)}.ics`)}
          >
            Add to Calendar
          </button>
        )}
      </div>
    </article>
  );
}

export default function Events() {
  const { acara = [], lokasi = {} } = useContent();

  return (
    <section id="acara" className="px-[12%] py-12 text-center">
      <Squiggle className="-ml-[9%] w-[118%] max-w-none" />

      <Reveal>
        <Bouquet className="mx-auto mt-20 w-[5.5rem] text-zaitun/75" />
        <Title className="mt-8 !text-[1.75rem]">Wedding Event</Title>
      </Reveal>

      <div className="mt-8 space-y-8">
        {acara.map((event, index) => (
          <Reveal key={index}>
            <EventCard event={event} />
          </Reveal>
        ))}
      </div>

      {lokasi.maps_embed_url && (
        <Reveal>
          <div className="mt-10 rounded-[255px_18px_225px_18px/18px_225px_18px_255px] border-[3px] border-marun p-2.5">
            <iframe
              className="block aspect-[4/3] w-full rounded-2xl border-0"
              src={lokasi.maps_embed_url}
              title={`Peta lokasi ${lokasi.nama || 'acara'}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </Reveal>
      )}
    </section>
  );
}
