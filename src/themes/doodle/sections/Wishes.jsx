import Reveal from '../../../components/ui/Reveal';
import useWishes, {
  ATTENDANCE,
  MESSAGE_MAX,
  MESSAGE_MIN,
  NAME_MAX,
  NAME_MIN,
  wishDateFormat,
  wishesEnabled,
} from '../../../hooks/useWishes';
import { Title } from '../art';
import { Chevron } from './art-d';

const LABEL = 'mb-2 block text-[0.9rem] font-bold uppercase tracking-[0.18em] text-marun';
const FIELD =
  'w-full rounded-none border-[1.5px] border-marun/25 bg-transparent px-3 py-2.5 text-base tracking-wide text-[#2b2a25] placeholder:text-[#2b2a25]/45 focus:border-marun';

function WishBoard({ defaultName }) {
  const {
    wishes, listStatus, retry, name, setName, message, setMessage, attendance, setAttendance,
    hasAttendance, sending, feedback, fieldProps, handleSubmit, listRef,
  } = useWishes(defaultName);

  return (
    <section id="ucapan" className="px-6 py-14 text-center">
      <Reveal>
        <Title>Wishes</Title>
        <p className="mt-3 text-[0.95rem] tracking-wide">Confirm your presence &amp; send prayers.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-9 space-y-5 border-2 border-marun px-5 py-9 text-left">
          <div>
            <label htmlFor="ucapan-nama" className={LABEL}>
              Full Name
            </label>
            <input
              id="ucapan-nama"
              type="text"
              autoComplete="name"
              placeholder="Type your name"
              required
              minLength={NAME_MIN}
              maxLength={NAME_MAX}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={FIELD}
              {...fieldProps('name')}
            />
          </div>

          {hasAttendance && (
            <div>
              <label htmlFor="ucapan-kehadiran" className={LABEL}>
                Attendance
              </label>
              <span className="relative inline-block max-w-full">
                <select
                  id="ucapan-kehadiran"
                  required
                  value={attendance}
                  onChange={(event) => setAttendance(event.target.value)}
                  className={`${FIELD} appearance-none bg-none pr-11`}
                  {...fieldProps('attendance')}
                >
                  <option value="" disabled>
                    Pilih kehadiran
                  </option>
                  {Object.entries(ATTENDANCE).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <Chevron className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#2b2a25]/40" />
              </span>
            </div>
          )}

          <div>
            <label htmlFor="ucapan-pesan" className={LABEL}>
              Message
            </label>
            <textarea
              id="ucapan-pesan"
              rows={4}
              placeholder="Write your prayers..."
              required
              minLength={MESSAGE_MIN}
              maxLength={MESSAGE_MAX}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className={`${FIELD} block resize-none`}
              {...fieldProps('message')}
            />
            {message.length > MESSAGE_MAX - 100 && (
              <p className="mt-1 text-right text-sm">
                {message.length}/{MESSAGE_MAX}
              </p>
            )}
          </div>

          <p
            id="ucapan-status"
            role="status"
            className={`text-[0.95rem] tracking-wide empty:!mt-0 ${feedback?.type === 'error' ? 'text-red-800' : 'text-zaitun'}`}
          >
            {feedback?.text}
          </p>

          <button
            type="submit"
            disabled={sending}
            className="!mt-6 min-h-[48px] w-full bg-marun px-4 text-base tracking-[0.12em] text-krem transition-opacity disabled:opacity-60"
          >
            {sending ? 'Mengirim…' : 'Send Wish'}
          </button>
        </form>
      </Reveal>

      <div className="mt-5">
        {listStatus === 'ready' && wishes.length > 0 ? (
          <ul
            ref={listRef}
            tabIndex={0}
            aria-label="Daftar ucapan"
            className="max-h-96 space-y-3 overflow-y-auto text-left"
          >
            {wishes.map((wish) => (
              <li key={wish.id} className="break-words border-[1.5px] border-marun/25 px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 text-lg font-bold leading-snug tracking-wide text-marun">{wish.name}</p>
                  {ATTENDANCE[wish.attendance] && (
                    <span
                      className={`shrink-0 rounded-full px-3 py-0.5 text-sm tracking-wide ${
                        wish.attendance === 'hadir' ? 'bg-zaitun text-krem' : 'border border-marun/50 text-marun'
                      }`}
                    >
                      {ATTENDANCE[wish.attendance]}
                    </span>
                  )}
                </div>
                <p className="mt-1 whitespace-pre-line text-base leading-snug tracking-wide">{wish.message}</p>
                {wish.created_at && (
                  <time dateTime={wish.created_at} className="mt-1 block text-sm text-[#2b2a25]/60">
                    {wishDateFormat.format(new Date(wish.created_at))}
                  </time>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="border-[1.5px] border-dashed border-marun/25 px-4 py-8 text-[0.95rem] tracking-wide text-[#2b2a25]/60">
            {listStatus === 'loading' && <p>Memuat ucapan…</p>}
            {listStatus === 'ready' && <p>Belum ada ucapan</p>}
            {listStatus === 'error' && (
              <>
                <p className="mb-3">Ucapan belum bisa dimuat.</p>
                <button type="button" onClick={retry} className="d-btn-outline">
                  Coba lagi
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default function Wishes({ defaultName = '' }) {
  if (!wishesEnabled) return null;
  return <WishBoard defaultName={defaultName} />;
}
