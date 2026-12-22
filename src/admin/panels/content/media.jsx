import { useState } from 'react';
import { Notice } from '../../ui';
import { getIn, useEditor } from './editor';
import { ItemTools, TextField } from './fields';
import { uploadAudio, uploadImage } from './upload';

const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';

function FileButton({ label, accept, multiple, disabled, onFiles }) {
  return (
    <label
      className={`btn-outline cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-bronze ${
        disabled ? 'pointer-events-none opacity-50' : ''
      }`}
    >
      {label}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          // Dikosongkan agar berkas yang sama bisa dipilih lagi.
          event.target.value = '';
          if (files.length) onFiles(files);
        }}
      />
    </label>
  );
}

/** Unggah satu berkas dan simpan URL-nya di `path`. */
function useSingleUpload(path, upload) {
  const { update, track } = useEditor();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async ([file]) => {
    setBusy(true);
    setError('');
    try {
      update(path, await track(() => upload(file)));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, run };
}

export function PhotoInput({ path, label, hint }) {
  const { draft, update } = useEditor();
  const src = getIn(draft, path);
  const { busy, error, run } = useSingleUpload(path, uploadImage);

  return (
    <div>
      <p className="mb-1 text-sm">{label}</p>
      <div className="flex flex-wrap items-center gap-3">
        {src ? (
          <img src={src} alt={label} className="h-24 w-20 border border-line object-cover" />
        ) : (
          <span className="flex h-24 w-20 items-center justify-center border border-dashed border-line text-center text-xs text-muted">
            Belum ada foto
          </span>
        )}
        <FileButton
          label={busy ? 'Mengunggah…' : src ? 'Ganti foto' : 'Unggah foto'}
          accept={IMAGE_ACCEPT}
          disabled={busy}
          onFiles={run}
        />
        {src && !busy && (
          <button type="button" className="btn-outline" onClick={() => update(path, '')}>
            Kosongkan
          </button>
        )}
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      <div className="mt-2">
        <Notice tone="error">{error}</Notice>
      </div>
    </div>
  );
}

export function MusicInput() {
  const { draft, update } = useEditor();
  const { busy, error, run } = useSingleUpload(['musik_url'], uploadAudio);

  return (
    <div className="space-y-3">
      <TextField
        path={['musik_url']}
        label="Alamat berkas musik"
        hint="Terisi otomatis setelah unggah. Kosongkan bila tidak ingin memakai musik."
      />
      {draft.musik_url && (
        <audio controls preload="none" src={draft.musik_url} className="w-full" />
      )}
      <div className="flex flex-wrap gap-3">
        <FileButton
          label={busy ? 'Mengunggah…' : 'Unggah musik (MP3/M4A, maks. 10 MB)'}
          accept=".mp3,.m4a,audio/mpeg,audio/mp4"
          disabled={busy}
          onFiles={run}
        />
        {draft.musik_url && !busy && (
          <button type="button" className="btn-outline" onClick={() => update(['musik_url'], '')}>
            Tanpa musik
          </button>
        )}
      </div>
      <Notice tone="error">{error}</Notice>
    </div>
  );
}

// Foto baru mengisi bingkai kosong lebih dulu, lalu ditambahkan di akhir.
const addPhoto = (list = [], url) => {
  const empty = list.indexOf('');
  if (empty === -1) return [...list, url];
  return list.map((item, index) => (index === empty ? url : item));
};

export function GalleryInput() {
  const { draft, update, track } = useEditor();
  const [progress, setProgress] = useState('');
  const [errors, setErrors] = useState([]);
  const items = draft.galeri ?? [];

  const run = async (files) => {
    setErrors([]);
    await track(async () => {
      for (const [index, file] of files.entries()) {
        setProgress(`Mengunggah ${index + 1} dari ${files.length}…`);
        try {
          const url = await uploadImage(file);
          update(['galeri'], (list) => addPhoto(list, url));
        } catch (failure) {
          setErrors((list) => [...list, `${file.name}: ${failure.message}`]);
        }
      }
    });
    setProgress('');
  };

  return (
    <div className="space-y-3">
      {items.length === 0 && <p className="text-sm text-muted">Galeri masih kosong.</p>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((src, index) => (
          <li key={index} className="space-y-3 border border-line bg-sand/30 p-3">
            {src ? (
              <img
                src={src}
                alt={`Foto galeri ${index + 1}`}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <p className="flex aspect-[4/3] items-center justify-center border border-dashed border-line text-sm text-muted">
                Bingkai kosong
              </p>
            )}
            <ItemTools
              path={['galeri']}
              index={index}
              label={`foto ${index + 1}`}
              confirmRemove={Boolean(src)}
            />
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted" aria-live="polite">
        {progress}
      </p>
      <div className="flex flex-wrap gap-3">
        <FileButton
          label="Unggah foto (boleh banyak)"
          accept={IMAGE_ACCEPT}
          multiple
          disabled={Boolean(progress)}
          onFiles={run}
        />
        <button
          type="button"
          className="btn-outline"
          onClick={() => update(['galeri'], (list) => [...(list ?? []), ''])}
        >
          Tambah bingkai kosong
        </button>
      </div>
      {errors.map((error) => (
        <Notice key={error} tone="error">
          {error}
        </Notice>
      ))}
    </div>
  );
}
