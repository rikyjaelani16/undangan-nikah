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
import { BatikFrame, Heading, Icon, TumpalBand } from '../art/Motifs';

const LABEL = 'mb-1 block font-sans text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#7A2E3A]';

function WishBoard({ defaultName }) {
  const {
    wishes, listStatus, retry, name, setName, message, setMessage, attendance, setAttendance,
    hasAttendance, sending, feedback, fieldProps, handleSubmit, listRef,
  } = useWishes(defaultName);

  return (
    <section id="ucapan" className="relative bg-[#EDE5D3] px-6 pb-16 pt-20 text-center">
      <TumpalBand className="absolute inset-x-0 top-0" />
      <Reveal>
        <Heading eyebrow="Konfirmasi Kehadiran">Ucapan &amp; Doa</Heading>
        <p className="mx-auto mt-4 max-w-[20rem] text-[1.05rem] italic leading-relaxed">
          Kabarkan kehadiran Anda dan titipkan doa restu untuk kami.
        </p>

        <BatikFrame className="mt-9 text-left">
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div>
              <label htmlFor="ucapan-nama" className={LABEL}>
                Nama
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
                className="ps-field"
                {...fieldProps('name')}
              />
            </div>

            {hasAttendance && (
              <div>
                <label htmlFor="ucapan-kehadiran" className={LABEL}>
                  Kehadiran
                </label>
                <span className="relative block">
                  <select
                    id="ucapan-kehadiran"
                    required
                    value={attendance}
                    onChange={(event) => setAttendance(event.target.value)}
                    className="ps-field appearance-none bg-none pr-9"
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
                  <Icon name="chevron" className="pointer-events-none absolute right-1 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7A2E3A]/60" />
                </span>
              </div>
            )}

            <div>
              <label htmlFor="ucapan-pesan" className={LABEL}>
                Ucapan &amp; Doa
              </label>
              <textarea
                id="ucapan-pesan"
                rows={4}
                placeholder="Tuliskan ucapan dan doa terbaik…"
                required
                minLength={MESSAGE_MIN}
                maxLength={MESSAGE_MAX}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="ps-field block resize-none"
                {...fieldProps('message')}
              />
              {message.length > MESSAGE_MAX - 100 && (
                <p className="mt-1 text-right font-sans text-xs">
                  {message.length}/{MESSAGE_MAX}
                </p>
              )}
            </div>

            <p
              id="ucapan-status"
              role="status"
              className={`font-sans text-[0.85rem] empty:!mt-0 ${feedback?.type === 'error' ? 'text-[#9B1C2C]' : 'text-[#4F6B4C]'}`}
            >
              {feedback?.text}
            </p>

            <button type="submit" disabled={sending} className="ps-btn !mt-4 w-full">
              {sending ? 'Mengirim…' : 'Kirim Ucapan'}
            </button>
          </form>
        </BatikFrame>
      </Reveal>

      <div className="mt-8">
        {listStatus === 'ready' && wishes.length > 0 ? (
          <ul ref={listRef} tabIndex={0} aria-label="Daftar ucapan" className="max-h-[28rem] space-y-3 overflow-y-auto pr-1 text-left">
            {wishes.map((wish) => (
              <li key={wish.id} className="break-words border-l-2 border-[#7A2E3A] bg-[#FBF7EE] px-4 py-3 shadow-[0_8px_18px_-14px_rgba(74,58,51,0.8)]">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 text-[1.15rem] font-semibold leading-snug text-[#7A2E3A]">{wish.name}</p>
                  {ATTENDANCE[wish.attendance] && (
                    <span
                      className={`shrink-0 rounded-full px-3 py-0.5 font-sans text-[0.7rem] tracking-wide ${
                        wish.attendance === 'hadir' ? 'bg-[#4F6B4C] text-[#F8F1E4]' : 'border border-[#7A2E3A]/50 text-[#7A2E3A]'
                      }`}
                    >
                      {ATTENDANCE[wish.attendance]}
                    </span>
                  )}
                </div>
                <p className="mt-1 whitespace-pre-line text-[1.05rem] leading-snug">{wish.message}</p>
                {wish.created_at && (
                  <time dateTime={wish.created_at} className="mt-1 block font-sans text-[0.72rem] text-[#4A3A33]/70">
                    {wishDateFormat.format(new Date(wish.created_at))}
                  </time>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="border border-dashed border-[#7A2E3A]/30 px-4 py-8 text-[1.02rem] text-[#4A3A33]/80">
            {listStatus === 'loading' && <p>Memuat ucapan…</p>}
            {listStatus === 'ready' && <p>Belum ada ucapan. Jadilah yang pertama.</p>}
            {listStatus === 'error' && (
              <>
                <p className="mb-3">Ucapan belum bisa dimuat.</p>
                <button type="button" onClick={retry} className="ps-btn-outline">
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
