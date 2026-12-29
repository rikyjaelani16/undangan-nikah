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
import { ChevronIcon, Heart, SendIcon } from '../art';
import { BUTTON, BUTTON_OUTLINE, Script, Tape, Title } from '../ui';

const LABEL = 'mb-1.5 block text-[0.9rem] font-medium text-[#5A4A42]';
const FIELD =
  'w-full rounded-xl border border-[#B98B6A]/55 bg-[#FBF8F3] px-3.5 py-2.5 text-base text-[#2B2522] placeholder:text-[#6B5E57]/60 focus:border-[#5A4A42] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#5A4A42]';

function WishBoard({ defaultName }) {
  const {
    wishes, listStatus, retry, name, setName, message, setMessage, attendance, setAttendance,
    hasAttendance, sending, feedback, fieldProps, handleSubmit, listRef,
  } = useWishes(defaultName);

  return (
    <section id="ucapan" className="px-6 py-12 text-center">
      <Reveal>
        <Title>Buku Tamu</Title>
        <Script className="mx-auto mt-2 max-w-[20rem] !text-[1.25rem]">
          Berikan doa &amp; ucapan terbaik Anda kepada kedua mempelai
        </Script>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="relative mt-8 space-y-4 rounded-[1.6rem] bg-[#FFFDF9]/95 px-5 pb-6 pt-8 text-left shadow-[0_18px_30px_-20px_rgba(60,45,35,0.6)]"
        >
          <Tape className="-top-2.5 left-8 -rotate-6" />
          <Tape tone="dot" className="-top-2.5 right-8 rotate-6" />

          <div>
            <label htmlFor="ucapan-nama" className={LABEL}>
              Nama <span aria-hidden="true" className="text-[#B5524A]">*</span>
            </label>
            <input
              id="ucapan-nama"
              type="text"
              autoComplete="name"
              placeholder="Tulis nama Anda"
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
                Konfirmasi Kehadiran <span aria-hidden="true" className="text-[#B5524A]">*</span>
              </label>
              <span className="relative block">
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
                <ChevronIcon className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8A5F42]" />
              </span>
            </div>
          )}

          <div>
            <label htmlFor="ucapan-pesan" className={LABEL}>
              Ucapan &amp; Doa <span aria-hidden="true" className="text-[#B5524A]">*</span>
            </label>
            <textarea
              id="ucapan-pesan"
              rows={4}
              placeholder="Tulis ucapan dan doa terbaik…"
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
            className={`text-[0.95rem] empty:!mt-0 ${feedback?.type === 'error' ? 'text-red-800' : 'text-[#4F6B3A]'}`}
          >
            {feedback?.text}
          </p>

          <button type="submit" disabled={sending} className={`${BUTTON} !mt-5 w-full`}>
            <SendIcon className="h-4 w-4" />
            {sending ? 'Mengirim…' : 'Kirim Ucapan'}
          </button>
        </form>
      </Reveal>

      <div className="mt-6">
        {listStatus === 'ready' && wishes.length > 0 ? (
          <ul
            ref={listRef}
            tabIndex={0}
            aria-label="Daftar ucapan"
            className="max-h-[26rem] space-y-3 overflow-y-auto rounded-2xl p-1 text-left"
          >
            {wishes.map((wish, index) => (
              <li
                key={wish.id}
                className={`break-words rounded-2xl border border-[#B98B6A]/30 bg-[#FBF7F1]/95 px-4 py-3 ${
                  index % 2 ? 'ml-3' : 'mr-3'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="sb-hand min-w-0 text-[1.35rem] font-bold leading-tight text-[#2B2522]">{wish.name}</p>
                  {ATTENDANCE[wish.attendance] && (
                    <span
                      className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-xs ${
                        wish.attendance === 'hadir' ? 'bg-[#5A4A42] text-white' : 'border border-[#946A4B]/60 text-[#7A5539]'
                      }`}
                    >
                      {ATTENDANCE[wish.attendance]}
                    </span>
                  )}
                </div>
                <p className="mt-1 whitespace-pre-line text-[0.95rem] leading-relaxed">{wish.message}</p>
                {wish.created_at && (
                  <time dateTime={wish.created_at} className="mt-1 block text-xs text-[#6B5E57]/85">
                    {wishDateFormat.format(new Date(wish.created_at))}
                  </time>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#B98B6A]/60 px-4 py-8 text-[0.95rem]">
            {listStatus === 'loading' && <p>Memuat ucapan…</p>}
            {listStatus === 'ready' && (
              <p className="flex items-center justify-center gap-2">
                <Heart className="h-4 w-4 text-[#B98B6A]" />
                Belum ada ucapan. Jadilah yang pertama!
              </p>
            )}
            {listStatus === 'error' && (
              <>
                <p className="mb-3">Ucapan belum bisa dimuat.</p>
                <button type="button" onClick={retry} className={BUTTON_OUTLINE}>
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
