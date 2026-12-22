import useWishes, {
  ATTENDANCE,
  MESSAGE_MAX,
  MESSAGE_MIN,
  NAME_MAX,
  NAME_MIN,
  wishDateFormat,
  wishesEnabled,
} from '../../hooks/useWishes';
import { Bloom, Divider } from '../ui/Ornaments';
import Reveal from '../ui/Reveal';
import SectionHeading from '../ui/SectionHeading';

const BADGE = { hadir: 'bg-olive text-paper', tidak_hadir: 'bg-sand text-ink' };

function WishBoard({ defaultName }) {
  const {
    wishes, listStatus, retry, name, setName, message, setMessage, attendance, setAttendance,
    hasAttendance, sending, feedback, fieldProps, handleSubmit, listRef,
  } = useWishes(defaultName);

  return (
    <section className="section relative overflow-clip">

      <Reveal className="relative">
        <SectionHeading
          eyebrow="Ucapan & Doa"
          title="Kirim Ucapan"
          description="Sampaikan doa dan harapan terbaik Anda untuk kami."
        />

        <form
          onSubmit={handleSubmit}
          noValidate
          className="card depth relative space-y-6 text-left"
        >

          <div>
            <label htmlFor="ucapan-nama" className="eyebrow block">
              Nama
            </label>
            <input
              id="ucapan-nama"
              type="text"
              autoComplete="name"
              required
              minLength={NAME_MIN}
              maxLength={NAME_MAX}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="input"
              {...fieldProps('name')}
            />
          </div>

          {hasAttendance && (
            <fieldset>
              <legend className="eyebrow mb-3">Konfirmasi kehadiran</legend>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(ATTENDANCE).map(([value, label]) => (
                  <label key={value} className="cursor-pointer">
                    <input
                      type="radio"
                      name="kehadiran"
                      value={value}
                      required
                      checked={attendance === value}
                      onChange={() => setAttendance(value)}
                      className="peer sr-only"
                      {...fieldProps('attendance')}
                    />
                    <span className="flex min-h-[44px] items-center justify-center rounded-full border border-olive/40 px-3 text-sm text-olive transition-colors peer-checked:border-olive peer-checked:bg-olive peer-checked:text-paper peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bronze">
                      {label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div>
            <label htmlFor="ucapan-pesan" className="eyebrow block">
              Ucapan
            </label>
            <textarea
              id="ucapan-pesan"
              rows={3}
              required
              minLength={MESSAGE_MIN}
              maxLength={MESSAGE_MAX}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="input resize-none"
              {...fieldProps('message')}
            />
            <p className="mt-1 text-right text-xs text-muted">
              {message.length}/{MESSAGE_MAX}
            </p>
          </div>

          <p
            id="ucapan-status"
            role="status"
            className={`text-sm ${feedback?.type === 'error' ? 'text-red-800' : 'text-olive'}`}
          >
            {feedback?.text}
          </p>

          <button type="submit" disabled={sending} className="btn w-full">
            {sending ? 'Mengirim…' : 'Kirim Ucapan'}
          </button>
        </form>
      </Reveal>

      <Divider className="mx-auto mt-12 w-40 text-clay" />

      <div className="mt-8 text-left">
        {listStatus === 'loading' && (
          <p className="text-center text-sm text-muted">Memuat ucapan…</p>
        )}

        {listStatus === 'error' && (
          <div className="text-center">
            <p className="mb-4 text-sm text-muted">Ucapan belum bisa dimuat.</p>
            <button type="button" onClick={retry} className="btn-outline">
              Coba lagi
            </button>
          </div>
        )}

        {listStatus === 'ready' && wishes.length === 0 && (
          <div className="text-center">
            <Bloom className="mx-auto mb-3 w-24" />
            <p className="text-sm text-muted">
              Belum ada ucapan. Jadilah yang pertama memberikan doa.
            </p>
          </div>
        )}

        {listStatus === 'ready' && wishes.length > 0 && (
          <ul
            ref={listRef}
            tabIndex={0}
            aria-label="Daftar ucapan"
            className="max-h-96 space-y-3 overflow-y-auto pb-2 pl-0.5 pr-2"
          >
            {wishes.map((wish) => (
              <li key={wish.id} className="break-words border border-line bg-paper p-5 shadow-[0_8px_14px_-10px_rgba(43,42,37,0.4)]">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 font-display text-xl font-medium leading-snug">
                    {wish.name}
                  </p>
                  {ATTENDANCE[wish.attendance] && (
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] tracking-wide ${BADGE[wish.attendance]}`}
                    >
                      {ATTENDANCE[wish.attendance]}
                    </span>
                  )}
                </div>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-muted">
                  {wish.message}
                </p>
                {wish.created_at && (
                  <time dateTime={wish.created_at} className="mt-2 block text-xs text-muted">
                    {wishDateFormat.format(new Date(wish.created_at))}
                  </time>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default function Wishes({ defaultName = '' }) {
  if (!wishesEnabled) return null;
  return <WishBoard defaultName={defaultName} />;
}
