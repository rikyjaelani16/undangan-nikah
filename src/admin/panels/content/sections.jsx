import { Field } from '../../ui';
import { useEditor } from './editor';
import { ListEditor, Section, TextField } from './fields';
import { GalleryInput, MusicInput, PhotoInput } from './media';

const VISIBILITY = {
  sambutan: 'Teks sambutan',
  mempelai: 'Profil mempelai',
  kutipan: 'Kutipan ayat di atas foto',
  hitung_mundur: 'Hitung mundur',
  cerita: 'Cerita kami',
  acara: 'Acara dan lokasi',
  busana: 'Dress code (di dalam bagian acara)',
  galeri: 'Galeri foto',
  hadiah: 'Hadiah dan rekening',
  ucapan: 'Ucapan dan konfirmasi kehadiran',
  turut_mengundang: 'Turut mengundang',
};

const ZONES = [
  { label: 'WIB', offset: '+07:00' },
  { label: 'WITA', offset: '+08:00' },
  { label: 'WIT', offset: '+09:00' },
];

// Menerima kode <iframe> dari menu "Sematkan peta" Google Maps.
const iframeSrc = (value) => {
  const match = value.match(/<iframe[^>]*?\ssrc=(["'])(.*?)\1/i);
  return match ? match[2].replace(/&amp;/g, '&').trim() : value;
};

function Person({ id, title }) {
  const path = (key) => ['mempelai', id, key];
  return (
    <fieldset className="min-w-0 space-y-3 border border-line bg-sand/30 p-3 sm:p-4">
      <legend className="px-1 text-sm text-bronze">{title}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField path={path('panggilan')} label="Nama panggilan" />
        <TextField path={path('nama')} label="Nama lengkap" />
        <TextField path={path('bapak')} label="Nama bapak" />
        <TextField path={path('ibu')} label="Nama ibu" />
        <TextField path={path('anak_ke')} label="Urutan anak" placeholder="Putri pertama" />
        <TextField path={path('instagram')} label="Instagram (boleh kosong)" placeholder="@nama" />
      </div>
      <PhotoInput path={path('foto')} label={`Foto ${title.toLowerCase()}`} />
    </fieldset>
  );
}

function TimezoneSelect() {
  const { draft, update } = useEditor();
  const current = draft.zona_waktu ?? {};
  const zones = ZONES.some((zone) => zone.offset === current.offset) ? ZONES : [...ZONES, current];

  return (
    <Field label="Zona waktu">
      <select
        className="admin-input"
        value={current.offset ?? ''}
        onChange={(event) =>
          update(['zona_waktu'], zones.find((zone) => zone.offset === event.target.value))
        }
      >
        {zones.map((zone) => (
          <option key={zone.offset} value={zone.offset}>
            {zone.label} ({zone.offset})
          </option>
        ))}
      </select>
    </Field>
  );
}

// Warna disimpan sebagai "#hex", atau {nama, kode} bila diberi nama.
function ColorRow({ path, item, index }) {
  const { update } = useEditor();
  const code = (typeof item === 'string' ? item : item.kode) ?? '';
  const name = typeof item === 'string' ? '' : (item.nama ?? '');
  const set = (kode, nama) => update(path, nama ? { nama, kode } : kode);

  return (
    <div className="flex flex-wrap items-end gap-3">
      <input
        type="color"
        aria-label={`Pilih warna ${index + 1}`}
        value={/^#[0-9a-f]{6}$/i.test(code) ? code : '#000000'}
        onChange={(event) => set(event.target.value.toUpperCase(), name)}
        className="h-11 w-14 cursor-pointer border border-line bg-paper p-1"
      />
      <Field label="Kode warna" className="w-32">
        <input
          type="text"
          value={code}
          onChange={(event) => set(event.target.value, name)}
          className="admin-input"
        />
      </Field>
      <Field label="Nama warna (boleh kosong)" className="min-w-[10rem] flex-1">
        <input
          type="text"
          value={name}
          onChange={(event) => set(code, event.target.value)}
          className="admin-input"
        />
      </Field>
    </div>
  );
}

function Visibility() {
  const { draft, update } = useEditor();
  return (
    <ul className="grid gap-x-4 sm:grid-cols-2">
      {Object.entries(draft.tampilkan).map(([key, shown]) => (
        <li key={key}>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={Boolean(shown)}
              onChange={(event) => update(['tampilkan', key], event.target.checked)}
              className="h-5 w-5 accent-olive"
            />
            {VISIBILITY[key] ?? key}
          </label>
        </li>
      ))}
    </ul>
  );
}

function ThemeSelect() {
  const { draft, update } = useEditor();

  return (
    <>
      <Field label="Desain" hint={`Pratinjau tanpa menyimpan: buka /?tema=${draft.tema || 'bunga'}`}>
        <select
          className="admin-input"
          value={draft.tema}
          onChange={(event) => update(['tema'], event.target.value)}
        >
          <option value="bunga">Desain 1: Bunga 3D</option>
          <option value="doodle">Desain 2: Doodle</option>
          <option value="kecil">Desain 3: Masa Kecil</option>
          <option value="pasundan">Desain 4: Pasundan (adat Sunda)</option>
          <option value="scrapbook">Desain 5: Scrapbook polaroid</option>
        </select>
      </Field>
      {draft.tema === 'doodle' && (
        <>
          <PhotoInput
            path={['foto_doodle_sampul']}
            label="Foto di dalam hati (sampul)"
            hint="Misalnya foto masa kecil. PNG tanpa latar tampil seperti stiker. Kosong: memakai foto sampul."
          />
          <PhotoInput
            path={['foto_doodle_utama']}
            label="Foto berdua (halaman utama)"
            hint="PNG tanpa latar tampil seperti stiker. Kosong: memakai foto sampul."
          />
        </>
      )}
      {draft.tema === 'kecil' && (
        <>
          <PhotoInput
            path={['foto_kecil_sampul']}
            label="Foto masa kecil berdua (sampul)"
            hint="Paling bagus PNG tanpa latar: tampil sebagai stiker bertepi marun. Kosong: memakai foto sampul."
          />
          <PhotoInput
            path={['foto_kecil_pria']}
            label="Foto wajah mempelai pria (masa kecil)"
            hint="Ditempel di atas gambar pengantin. PNG wajah tanpa latar paling pas. Kosong: memakai foto mempelai pria."
          />
          <PhotoInput
            path={['foto_kecil_wanita']}
            label="Foto wajah mempelai wanita (masa kecil)"
            hint="Ditempel di atas gambar pengantin. PNG wajah tanpa latar paling pas. Kosong: memakai foto mempelai wanita."
          />
        </>
      )}
    </>
  );
}

export default function Sections() {
  const { draft } = useEditor();

  return (
    <>
      <Section title="Desain undangan" description="Tampilan yang dilihat tamu. Isinya sama." open>
        <ThemeSelect />
      </Section>

      <Section title="Mempelai" description="Nama, orang tua, dan foto." open>
        <Person id="wanita" title="Mempelai wanita" />
        <Person id="pria" title="Mempelai pria" />
      </Section>

      <Section title="Tanggal, sampul, dan musik">
        <TextField
          path={['tanggal']}
          type="date"
          label="Tanggal pernikahan"
          hint="Tampil di sampul. Tanggal tiap acara diatur di bagian Acara."
        />
        <PhotoInput
          path={['foto_sampul']}
          label="Foto sampul"
          hint="Jika dikosongkan, dipakai foto bawaan."
        />
        <MusicInput />
      </Section>

      <Section title="Pembuka dan sambutan">
        <TextField path={['pembuka', 'salam']} label="Salam" />
        <TextField path={['pembuka', 'ayat']} label="Ayat atau kutipan" multiline />
        <TextField path={['pembuka', 'sumber']} label="Sumber kutipan" />
        <ListEditor
          path={['sambutan']}
          itemLabel="paragraf"
          addLabel="Tambah paragraf"
          newItem={() => ''}
        >
          {(path, _item, index) => (
            <TextField path={path} label={`Isi paragraf ${index + 1}`} multiline />
          )}
        </ListEditor>
      </Section>

      <Section title="Cerita kami">
        <ListEditor
          path={['cerita']}
          itemLabel="cerita"
          addLabel="Tambah cerita"
          newItem={() => ({ judul: '', isi: '', foto: '', waktu: '' })}
          confirmRemove
        >
          {(path) => (
            <>
              <TextField path={[...path, 'judul']} label="Judul" />
              <TextField path={[...path, 'waktu']} label="Waktu" placeholder="Maret, 2021" />
              <TextField path={[...path, 'isi']} label="Isi cerita" multiline />
              <PhotoInput path={[...path, 'foto']} label="Foto cerita (boleh kosong)" />
            </>
          )}
        </ListEditor>
      </Section>

      <Section title="Acara" description="Hitung mundur memakai acara pertama.">
        <TimezoneSelect />
        <ListEditor
          path={['acara']}
          itemLabel="acara"
          addLabel="Tambah acara"
          newItem={() => ({ nama: '', tanggal: draft.tanggal, mulai: '', selesai: '' })}
          confirmRemove
        >
          {(path) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField path={[...path, 'nama']} label="Nama acara" />
              <TextField path={[...path, 'tanggal']} type="date" label="Tanggal" />
              <TextField path={[...path, 'mulai']} type="time" label="Jam mulai" />
              <TextField
                path={[...path, 'selesai']}
                type="time"
                label="Jam selesai"
                hint="Boleh kosong."
              />
            </div>
          )}
        </ListEditor>
      </Section>

      <Section title="Lokasi">
        <TextField path={['lokasi', 'nama']} label="Nama tempat" />
        <TextField path={['lokasi', 'alamat']} label="Alamat" multiline />
        <TextField
          path={['lokasi', 'maps_url']}
          type="url"
          label="Tautan Google Maps"
          hint="Google Maps > Bagikan > Salin link."
        />
        <TextField
          path={['lokasi', 'maps_embed_url']}
          label="Peta sematan"
          multiline
          transform={iframeSrc}
          hint="Google Maps > Bagikan > Sematkan peta > Salin HTML, lalu tempel di sini."
        />
        {draft.lokasi.maps_embed_url?.startsWith('https://') && (
          <iframe
            title="Pratinjau peta"
            src={draft.lokasi.maps_embed_url}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="aspect-[4/3] w-full border border-line"
          />
        )}
      </Section>

      <Section title="Galeri" description="Urutan di sini sama dengan urutan di undangan.">
        <GalleryInput />
      </Section>

      <Section title="Hadiah">
        <TextField path={['hadiah', 'pesan']} label="Pesan pengantar" multiline />
        <ListEditor
          path={['hadiah', 'rekening']}
          itemLabel="rekening"
          addLabel="Tambah rekening"
          newItem={() => ({ bank: '', nomor: '', atas_nama: '' })}
          confirmRemove
        >
          {(path) => (
            <div className="grid gap-3 sm:grid-cols-3">
              <TextField path={[...path, 'bank']} label="Bank / dompet" />
              <TextField path={[...path, 'nomor']} label="Nomor" inputMode="numeric" />
              <TextField path={[...path, 'atas_nama']} label="Atas nama" />
            </div>
          )}
        </ListEditor>
        <TextField path={['hadiah', 'kado', 'penerima']} label="Penerima kado" />
        <TextField
          path={['hadiah', 'kado', 'alamat']}
          label="Alamat kirim kado"
          hint="Kosongkan bila tidak menerima kiriman kado."
          multiline
        />
      </Section>

      <Section title="Busana tamu">
        <TextField path={['busana', 'keterangan']} label="Keterangan" multiline />
        <ListEditor
          path={['busana', 'warna']}
          itemLabel="warna"
          addLabel="Tambah warna"
          newItem={() => '#3E4A38'}
        >
          {(path, item, index) => <ColorRow path={path} item={item} index={index} />}
        </ListEditor>
      </Section>

      <Section title="Turut mengundang">
        <ListEditor
          path={['turut_mengundang']}
          itemLabel="keluarga"
          addLabel="Tambah nama"
          newItem={() => ''}
        >
          {(path, _item, index) => <TextField path={path} label={`Nama ${index + 1}`} />}
        </ListEditor>
      </Section>

      <Section title="Bagian yang ditampilkan" description="Hilangkan centang untuk menyembunyikan.">
        <Visibility />
      </Section>
    </>
  );
}
