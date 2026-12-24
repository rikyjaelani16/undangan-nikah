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
import { Words } from '../ui';

function Board({ defaultName }) {
  const {
    wishes, listStatus, retry, name, setName, message, setMessage, attendance, setAttendance,
    hasAttendance, sending, feedback, fieldProps, handleSubmit, listRef,
  } = useWishes(defaultName);

  return (
    <section className="kc-page">
      <Words as="h2" className="mx-auto max-w-[20rem] text-center text-[1.3rem] leading-snug">
        Mohon bantu kami mempersiapkan semuanya dengan mengisi formulir RSVP.
      </Words>
      <Reveal>
        <form onSubmit={handleSubmit} noValidate className="mx-auto mt-8 max-w-[22rem] space-y-5 text-[1.1rem]">
          <div>
            <label htmlFor="ucapan-nama" className="text-[var(--kc-red)]">Nama</label>
            <input
              id="ucapan-nama"
              type="text"
              autoComplete="name"
              placeholder="Nama Anda"
              required
              minLength={NAME_MIN}
              maxLength={NAME_MAX}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="kc-field"
              {...fieldProps('name')}
            />
          </div>
          {hasAttendance && (
            <div>
              <label htmlFor="ucapan-kehadiran" className="text-[var(--kc-red)]">Kehadiran</label>
              <select
                id="ucapan-kehadiran"
                required
                value={attendance}
                onChange={(event) => setAttendance(event.target.value)}
                className="kc-field"
                {...fieldProps('attendance')}
              >
                <option value="" disabled>Pilih kehadiran</option>
                {Object.entries(ATTENDANCE).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label htmlFor="ucapan-pesan" className="text-[var(--kc-red)]">Ucapan dan doa</label>
            <textarea
              id="ucapan-pesan"
              rows={3}
              placeholder="Tulis ucapan Anda"
              required
              minLength={MESSAGE_MIN}
              maxLength={MESSAGE_MAX}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="kc-field block resize-none"
              {...fieldProps('message')}
            />
          </div>
          <p id="ucapan-status" role="status" className={`empty:hidden ${feedback?.type === 'error' ? 'text-red-800' : ''}`}>
            {feedback?.text}
          </p>
          <div className="text-center">
            <button type="submit" disabled={sending} className="kc-btn">
              {sending ? 'Mengirim…' : 'Kirim RSVP'}
            </button>
          </div>
        </form>
      </Reveal>

      <div className="mx-auto mt-10 w-full max-w-[22rem]">
        {listStatus === 'loading' && <p className="text-center">Memuat ucapan…</p>}
        {listStatus === 'error' && (
          <div className="text-center">
            <p className="mb-3">Ucapan belum bisa dimuat.</p>
            <button type="button" onClick={retry} className="kc-btn">Coba lagi</button>
          </div>
        )}
        {listStatus === 'ready' && wishes.length > 0 && (
          <ul ref={listRef} tabIndex={0} aria-label="Daftar ucapan" className="max-h-80 space-y-4 overflow-y-auto">
            {wishes.map((wish) => (
              <li key={wish.id} className="break-words border-b-2 border-dashed border-[#4d6038]/40 pb-3">
                <p className="text-[1.15rem] leading-snug text-[var(--kc-red)]">
                  {wish.name}
                  {ATTENDANCE[wish.attendance] && <span className="text-[0.95rem] text-[var(--kc-green)]"> ({ATTENDANCE[wish.attendance]})</span>}
                </p>
                <p className="mt-1 whitespace-pre-line leading-snug">{wish.message}</p>
                {wish.created_at && (
                  <time dateTime={wish.created_at} className="mt-1 block text-[0.9rem]">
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

export default function Rsvp({ defaultName = '' }) {
  if (!wishesEnabled) return null;
  return <Board defaultName={defaultName} />;
}
