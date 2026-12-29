import Reveal from '../../../components/ui/Reveal';
import { useContent } from '../../../context/content';
import { buildIcs, downloadIcs } from '../../../lib/calendar';
import { formatLongDate } from '../../../lib/date';
import { Heading, Icon, LilyCorner } from '../art/Motifs';
import { COLORS, curtainTile } from '../art/patterns';

const FRAME_TILE = curtainTile('#E9C9A0', COLORS.maroon);

const slug = (text = 'acara') =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'acara';

const formatTime = ({ mulai, selesai }, zone) =>
  mulai ? [`${mulai} - ${selesai || 'selesai'}`, zone].filter(Boolean).join(' ') : '';

/** "Minggu, 20 April 2025" dipecah jadi hari | tanggal | bulan tahun. */
function DateBlock({ iso }) {
  const text = formatLongDate(iso);
  const match = /^([^,]+), (\d{1,2}) (.+)$/.exec(text);

  if (!match) {
    return <p className="mt-4 text-[1.1rem]">{text}</p>;
  }

  const [, weekday, day, monthYear] = match;
  return (
    <time dateTime={iso} className="mt-5 flex items-center justify-center gap-4">
      <span className="w-[5.5rem] border-y border-[#7A2E3A]/40 py-1 text-right font-sans text-[0.72rem] uppercase tracking-[0.2em]">
        {weekday}
      </span>
      <span className="font-display text-[3rem] font-medium leading-none text-[#7A2E3A]">{day}</span>
      <span className="w-[5.5rem] border-y border-[#7A2E3A]/40 py-1 text-left font-sans text-[0.72rem] uppercase tracking-[0.2em]">
        {monthYear}
      </span>
    </time>
  );
}

function EventCard({ event }) {
  const { lokasi: venue = {}, zona_waktu: zone = {}, mempelai } = useContent();
  const couple = [mempelai.wanita.panggilan, mempelai.pria.panggilan].filter(Boolean).join(' & ');
  const ics = buildIcs({ event, offset: zone.offset, location: venue, couple });
  const time = formatTime(event, zone.label);

  return (
    <article className="relative break-words border border-[#7A2E3A]/30 bg-[#FBF7EE] px-6 pb-9 pt-11 text-center shadow-[0_20px_40px_-30px_rgba(74,58,51,0.8)]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-2 border border-[#C9A86A]/60" />
      <LilyCorner className="-left-7 -top-8 w-32" />
      <LilyCorner className="-bottom-8 -right-7 w-32 rotate-180" />

      <h3 className="ps-script relative mt-3 text-[2.6rem] leading-tight text-[#7A2E3A]">{event.nama}</h3>
      {event.tanggal && <DateBlock iso={event.tanggal} />}

      {time && (
        <p className="mt-5 inline-flex items-center gap-2 font-sans text-[0.85rem] tracking-[0.12em] text-[#4A3A33]">
          <Icon name="clock" className="h-4 w-4 text-[#7A2E3A]" />
          {time}
        </p>
      )}

      {(venue.nama || venue.alamat) && (
        <div className="mt-5">
          <Icon name="pin" className="mx-auto h-5 w-5 text-[#7A2E3A]" />
          {venue.nama && <p className="mt-2 text-[1.2rem] font-semibold leading-snug">{venue.nama}</p>}
          {venue.alamat && <address className="mt-1 text-[1.02rem] not-italic leading-snug">{venue.alamat}</address>}
        </div>
      )}

      <div className="relative mt-7 flex flex-col items-center gap-2.5">
        {venue.maps_url && (
          <a href={venue.maps_url} target="_blank" rel="noopener noreferrer" className="ps-btn">
            <Icon name="pin" />
            Lihat Lokasi
          </a>
        )}
        {ics && (
          <button
            type="button"
            className="ps-btn-outline"
            aria-label={`Simpan ke Kalender: ${event.nama || 'acara'}`}
            onClick={() => downloadIcs(ics, `${slug(event.nama)}.ics`)}
          >
            <Icon name="calendar" />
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
    <section id="acara" className="ps-paper px-7 py-16">
      <Reveal>
        <Heading eyebrow={'Waktu & Tempat'}>Rangkaian Acara</Heading>
      </Reveal>

      <div className="mt-12 space-y-14">
        {acara.map((event, index) => (
          <Reveal key={index}>
            <EventCard event={event} />
          </Reveal>
        ))}
      </div>

      {lokasi.maps_embed_url && (
        <Reveal>
          <div
            className="mt-14 rounded-[1.4rem] p-[6px] shadow-[0_20px_40px_-28px_rgba(74,58,51,0.8)]"
            style={{ backgroundImage: FRAME_TILE, backgroundSize: '120px 120px' }}
          >
            <iframe
              className="block aspect-[4/3] w-full rounded-[1rem] border-0 bg-[#FBF7EE]"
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
