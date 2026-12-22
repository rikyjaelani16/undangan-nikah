// [posisi kiri %, lebar px, lama jatuh s, jeda s, geser px, gambar]
// Hanya di tepi kolom, supaya tidak melintas di atas teks yang sedang dibaca.
const PETALS = [
  [-2, 34, 14, -2, 22, 'petal'],
  [7, 26, 19, -12, -18, 'petalIvory'],
  [3, 40, 23, -17, 14, 'petal'],
  [84, 30, 17, -6, 18, 'petalIvory'],
  [91, 44, 15, -11, -20, 'petal'],
  [87, 24, 21, -1, 24, 'petal'],
];

/** Kelopak yang jatuh pelan di atas kolom undangan. Murni hiasan. */
export default function FallingPetals() {
  return (
    <div
      aria-hidden="true"
      className="petals pointer-events-none fixed inset-0 z-[45] mx-auto w-full max-w-[440px] overflow-hidden lg:mr-0"
    >
      {PETALS.map(([left, size, duration, delay, drift, name]) => (
        <span
          key={left}
          className="petal absolute top-0 block"
          style={{
            left: `${left}%`,
            width: size,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
            '--drift': `${drift}px`,
          }}
        >
          <img
            src={`/images/flora/${name}.webp`}
            alt=""
            className="w-full opacity-90"
            style={{ animationDuration: `${duration / 4}s`, animationDelay: `${delay}s` }}
          />
        </span>
      ))}
    </div>
  );
}
