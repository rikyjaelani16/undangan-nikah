import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { buildIcs, downloadIcs } from '../../../lib/calendar';
import { formatLongDate } from '../../../lib/date';
import { CalendarIcon, ClockIcon, Doves, DriedSprig, PinIcon, Rings } from '../art';
import { BUTTON, BUTTON_OUTLINE, Script, Tape, Title } from '../ui';
import { coupleOf, timeRange } from '../util';

const slug = (text = 'acara') =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'acara';

function EventCard({ event, index }) {
  const data = useContent();
  const { lokasi: venue = {}, zona_waktu: zone = {} } = data;
  const ics = buildIcs({ event, offset: zone.offset, location: venue, couple: coupleOf(data).join(' & ') });
  const time = timeRange(event, zone.label);
  const Art = index % 2 === 0 ? Doves : Rings;

  return (
    <article className="sb-crumpled relative break-words rounded-[2rem] px-6 pb-9 pt-10 text-center">
      <Tape tone={index % 2 ? 'stripe' : 'kraft'} className={`-top-2.5 ${index % 2 ? 'right-8 rotate-6' : 'left-8 -rotate-6'}`} />
      <DriedSprig className={`absolute -top-8 w-12 ${index % 2 ? '-left-3 -scale-x-100 -rotate-12' : '-right-3 rotate-12'}`} />

      <h3 className="sb-brush text-[2.5rem] leading-none text-[#2B2522]">{event.nama || 'Acara'}</h3>
      <Art className={`sb-float mx-auto mt-4 ${index % 2 === 0 ? 'w-36' : 'w-24'}`} />

      {event.tanggal && (
        <time dateTime={event.tanggal} className="sb-brush mt-4 block text-[1.6rem] leading-tight text-[#2B2522]">
          {formatLongDate(event.tanggal)}
        </time>
      )}
      {time && (
        <p className="mt-1 inline-flex items-center gap-1.5 text-[0.95rem]">
          <ClockIcon className="h-4 w-4 text-[#8A5F42]" />
          {time}
        </p>
      )}

      {(venue.nama || venue.alamat) && (
        <div className="mt-6">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#F7E3D9] text-[#B5524A] shadow-inner">
            <PinIcon className="h-5 w-5" />
          </span>
          {venue.nama && <p className="sb-brush mt-3 text-[1.55rem] leading-tight text-[#2B2522]">{venue.nama}</p>}
          {venue.alamat && <address className="mx-auto mt-1 max-w-[18rem] text-[0.95rem] not-italic leading-relaxed">{venue.alamat}</address>}
        </div>
      )}

      <div className="mt-6 flex flex-col items-center gap-2.5">
        {venue.maps_url && (
          <a href={venue.maps_url} target="_blank" rel="noopener noreferrer" className={BUTTON}>
            <PinIcon className="h-5 w-5" />
            Kunjungi via Gmaps
          </a>
        )}
        {ics && (
          <button
            type="button"
            className={BUTTON_OUTLINE}
            aria-label={`Simpan ke kalender: ${event.nama || 'acara'}`}
            onClick={() => downloadIcs(ics, `${slug(event.nama)}.ics`)}
          >
            <CalendarIcon className="h-4 w-4" />
            Simpan ke Kalender
          </button>
        )}
      </div>
    </article>
  );
}

export default function Events() {
  const { acara = [], lokasi = {} } = useContent();
  if (acara.length === 0 && !lokasi.maps_embed_url) return null;

  return (
    <section id="acara" className="px-6 py-12 text-center">
      <Reveal>
        <Script>Dengan penuh sukacita, kami mengundang Anda pada</Script>
        <Title className="mt-1">Rangkaian Acara</Title>
      </Reveal>

      <div className="mt-12 space-y-12">
        {acara.map((event, index) => (
          <Reveal key={index}>
            <EventCard event={event} index={index} />
          </Reveal>
        ))}
      </div>

      {lokasi.maps_embed_url && (
        <Reveal className="mt-12">
          <div className="relative rounded-[1.6rem] bg-[#FFFDF9] p-2.5 shadow-[0_18px_30px_-18px_rgba(60,45,35,0.55)]">
            <Tape className="-top-2.5 left-6 -rotate-12" />
            <Tape tone="dot" className="-top-2.5 right-6 rotate-12" />
            <iframe
              className="block aspect-[4/3] w-full rounded-[1.2rem] border-0"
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
