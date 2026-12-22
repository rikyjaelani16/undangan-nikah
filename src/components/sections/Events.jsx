import { useContent } from '../../context/content';
import { buildIcs, downloadIcs } from '../../lib/calendar';
import { Bloom, Divider } from '../ui/Ornaments';
import Reveal from '../ui/Reveal';
import SectionHeading from '../ui/SectionHeading';

const slug = (text = 'acara') =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'acara';

// Memecah "2025-04-20" menjadi bagian-bagian untuk tampilan tanggal besar.
const dateParts = (iso) => {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  const part = (options) => new Intl.DateTimeFormat('id-ID', options).format(date);
  return {
    weekday: part({ weekday: 'long' }),
    day: part({ day: 'numeric' }),
    month: part({ month: 'long' }),
    year: part({ year: 'numeric' }),
  };
};

const colorNames = {
  '#3e4a38': 'Hijau zaitun',
  '#b25f3a': 'Terakota',
  '#d9cfbe': 'Krem',
  '#f7f3ec': 'Gading',
};

const formatTime = ({ mulai, selesai }, timezone) => {
  if (!mulai) return '';
  const range = [mulai, selesai || 'selesai']
    .map((time) => time.replace(':', '.'))
    .join(' – ');
  return [range, timezone.label].filter(Boolean).join(' ');
};

function EventCard({ event, flower }) {
  const { lokasi: venue, zona_waktu: timezone, mempelai } = useContent();
  const couple = [mempelai.wanita.panggilan, mempelai.pria.panggilan].filter(Boolean).join(' & ');
  const date = dateParts(event.tanggal);
  const time = formatTime(event, timezone);
  const ics = buildIcs({
    event,
    offset: timezone.offset,
    location: venue,
    couple,
  });

  return (
    <article className="depth relative rounded-t-[8rem] border border-line bg-paper bg-gradient-to-b from-white/60 to-transparent px-3 pb-3 pt-3">
      {/* Bunga di puncak lengkung, menjorok keluar kartu. */}
      <Bloom variant={flower} className="absolute left-1/2 top-0 z-10 w-28 -translate-x-1/2 -translate-y-1/2" />

      <div className="relative rounded-t-[7.3rem] border border-line/80 px-3 pb-8 pt-16 shadow-[inset_0_2px_8px_-4px_rgba(43,42,37,0.25)]">
        <h3 className="text-4xl font-medium italic text-clay">{event.nama}</h3>

        {date && (
          <time
            dateTime={event.tanggal}
            className="mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-3"
          >
            <span className="border-y border-olive/30 py-2 text-xs uppercase tracking-[0.2em]">
              {date.weekday}
            </span>{' '}
            <span className="px-1 font-display text-7xl leading-none text-olive">
              {date.day}
            </span>{' '}
            <span className="border-y border-olive/30 py-2 text-xs uppercase tracking-[0.2em]">
              {date.month}
            </span>{' '}
            <span className="col-span-3 font-display text-2xl tracking-[0.3em] text-olive">
              {date.year}
            </span>
          </time>
        )}

        {time && <p className="mt-6 text-base tracking-wide">Pukul {time}</p>}
        {venue.nama && (
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {[venue.nama, venue.alamat].filter(Boolean).join(', ')}
          </p>
        )}

        {ics && (
          <button
            type="button"
            className="btn-outline mt-7 bg-paper"
            aria-label={`Simpan ${event.nama || 'acara'} ke Kalender`}
            onClick={() => downloadIcs(ics, `${slug(event.nama)}.ics`)}
          >
            Simpan ke Kalender
          </button>
        )}
      </div>
    </article>
  );
}

function Venue() {
  const { lokasi: venue } = useContent();
  const { nama, alamat, maps_url: mapsUrl, maps_embed_url: embedUrl } = venue;
  if (!nama && !alamat && !mapsUrl && !embedUrl) return null;

  return (
    <div className="mt-16">
      <p className="eyebrow">Lokasi</p>
      {nama && <h3 className="mt-3 text-3xl font-medium">{nama}</h3>}
      {alamat && (
        <address className="mt-2 text-sm not-italic leading-relaxed text-muted">
          {alamat}
        </address>
      )}
      {embedUrl && (
        <iframe
          className="depth mt-6 aspect-[4/3] w-full rounded-t-[6rem] border-4 border-paper"
          src={embedUrl}
          title={`Peta lokasi ${nama || 'acara'}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      )}
      {mapsUrl && (
        <a
          className="btn mt-6"
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Buka di Google Maps
        </a>
      )}
    </div>
  );
}

function DressCode() {
  const { busana } = useContent();
  const { keterangan, warna = [] } = busana ?? {};
  if (!keterangan && warna.length === 0) return null;

  // Tiap warna boleh berupa "#hex" atau { "nama": "...", "kode": "#hex" }.
  const swatches = warna.map((item) => {
    const code = typeof item === 'string' ? item : item.kode;
    return { code, name: item.nama || colorNames[code?.toLowerCase()] || code };
  });

  return (
    <div className="depth relative mt-16 overflow-hidden border border-line bg-paper px-6 py-12">
      <div className="relative">
        <p className="eyebrow">Dress Code</p>
        <h3 className="mt-3 text-3xl font-medium">Busana Tamu</h3>
        <Divider className="mx-auto mt-4 w-28 text-bronze" />
        {keterangan && (
          <p className="mx-auto mt-5 max-w-xs text-sm leading-relaxed text-muted">
            {keterangan}
          </p>
        )}
        {swatches.length > 0 && (
          <ul className="mt-7 grid grid-cols-4 gap-2">
            {swatches.map(({ code, name }, index) => (
              <li key={index}>
                <span
                  aria-hidden="true"
                  className="mx-auto block h-11 w-11 rounded-full shadow-[inset_0_-3px_6px_rgba(0,0,0,0.25),0_8px_10px_-4px_rgba(43,42,37,0.5)] ring-4 ring-sand"
                  style={{
                    backgroundColor: code,
                    // Kilau di kiri atas membuat contoh warna terlihat membulat.
                    backgroundImage:
                      'radial-gradient(circle at 32% 26%, rgba(255,255,255,0.55), transparent 42%, rgba(0,0,0,0.18))',
                  }}
                />
                <span className="mt-3 block text-xs leading-tight">{name}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function Events() {
  const { acara: events, tampilkan } = useContent();

  return (
    <section className="section relative overflow-clip bg-sand">
      <div className="relative">
        <Reveal>
          <SectionHeading eyebrow="Rangkaian Acara" title="Waktu & Tempat" />
        </Reveal>
        <div className="space-y-16 pt-6">
          {events.map((event, index) => (
            <Reveal key={index}>
              <EventCard event={event} flower={index % 2 ? 'peony' : 'rose'} />
            </Reveal>
          ))}
        </div>
        <Reveal>
          <Venue />
        </Reveal>
        {tampilkan.busana && (
          <Reveal>
            <DressCode />
          </Reveal>
        )}
      </div>
    </section>
  );
}
