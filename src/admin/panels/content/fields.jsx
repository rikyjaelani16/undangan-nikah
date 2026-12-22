import { Field } from '../../ui';
import { getIn, move, useEditor } from './editor';

export function Section({ title, description, open = false, children }) {
  return (
    <details className="border border-line bg-paper" open={open}>
      <summary className="cursor-pointer select-none px-5 py-4 marker:text-bronze">
        <span className="font-display text-2xl font-medium">{title}</span>
        {description && <span className="mt-1 block text-sm text-muted">{description}</span>}
      </summary>
      <div className="space-y-4 border-t border-line p-4 sm:p-5">{children}</div>
    </details>
  );
}

/** Input teks yang terikat ke `path` di dalam isi undangan. */
export function TextField({ path, label, hint, multiline, className, transform, ...props }) {
  const { draft, update } = useEditor();
  const Input = multiline ? 'textarea' : 'input';

  return (
    <Field label={label} hint={hint} className={className}>
      <Input
        {...(multiline ? { rows: 3 } : { type: 'text' })}
        {...props}
        value={getIn(draft, path) ?? ''}
        onChange={(event) => {
          const { value } = event.target;
          update(path, transform ? transform(value) : value);
        }}
        className="admin-input"
      />
    </Field>
  );
}

const toolClass = 'btn-outline px-4 disabled:pointer-events-none disabled:opacity-40';

export function ItemTools({ path, index, label, confirmRemove }) {
  const { draft, update, uploading } = useEditor();
  const length = getIn(draft, path)?.length ?? 0;
  // Urutan dikunci selama unggah agar hasilnya tidak masuk ke butir yang salah.
  const locked = uploading > 0;

  const remove = () => {
    if (confirmRemove && !window.confirm(`Hapus ${label}?`)) return;
    update(path, (list) => list.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        className={toolClass}
        disabled={locked || index === 0}
        aria-label={`Naikkan ${label}`}
        onClick={() => update(path, (list) => move(list, index, index - 1))}
      >
        Naik
      </button>
      <button
        type="button"
        className={toolClass}
        disabled={locked || index === length - 1}
        aria-label={`Turunkan ${label}`}
        onClick={() => update(path, (list) => move(list, index, index + 1))}
      >
        Turun
      </button>
      <button
        type="button"
        className={`${toolClass} border-red-800/40 text-red-800 hover:border-red-800 hover:bg-red-800`}
        disabled={locked}
        aria-label={`Hapus ${label}`}
        onClick={remove}
      >
        Hapus
      </button>
    </div>
  );
}

/** Daftar yang bisa ditambah, dihapus, dan diurutkan. `children(itemPath, item, index)` */
export function ListEditor({ path, itemLabel, newItem, addLabel, confirmRemove, children }) {
  const { draft, update } = useEditor();
  const items = getIn(draft, path) ?? [];

  return (
    <div className="space-y-3">
      {items.length === 0 && <p className="text-sm text-muted">Belum ada {itemLabel}.</p>}
      {items.map((item, index) => (
        <fieldset key={index} className="min-w-0 space-y-3 border border-line bg-sand/30 p-3 sm:p-4">
          <legend className="px-1 text-sm text-bronze">
            {`${itemLabel.charAt(0).toUpperCase()}${itemLabel.slice(1)} ${index + 1}`}
          </legend>
          {children([...path, index], item, index)}
          <ItemTools
            path={path}
            index={index}
            label={`${itemLabel} ${index + 1}`}
            confirmRemove={confirmRemove}
          />
        </fieldset>
      ))}
      <button
        type="button"
        className="btn-outline"
        onClick={() => update(path, (list) => [...(list ?? []), newItem()])}
      >
        {addLabel}
      </button>
    </div>
  );
}
