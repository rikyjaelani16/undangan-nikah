// Ornamen botani buatan sendiri. Semuanya dekoratif: tersembunyi dari pembaca
// layar dan tidak menangkap klik. Ukuran diatur pemanggil lewat className.
// Gambar bunganya dirender dari model 3D (lihat tools/flora).

const ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

const decorative = (className) => ({
  'aria-hidden': true,
  focusable: 'false',
  className: `pointer-events-none select-none ${className}`,
});

// Pembungkus mengatur posisi dan putaran; gambar di dalamnya yang bergerak,
// sehingga animasi tidak menimpa transform dari pemanggil.
function Art({ name, width, height, className, motion }) {
  return (
    <span aria-hidden="true" className={`pointer-events-none block select-none ${className}`}>
      <img
        src={`/images/flora/${name}.webp`}
        alt=""
        width={width}
        height={height}
        decoding="async"
        draggable="false"
        className={`h-auto w-full ${motion}`}
      />
    </span>
  );
}

export function Bloom({ variant = 'rose', className = '' }) {
  return <Art name={variant} width={512} height={512} className={className} motion="float3d" />;
}

export function Sprig({ className = '' }) {
  return <Art name="sprig" width={320} height={624} className={className} motion="float3d" />;
}

// Rangkaian sudut: kiri atas, atau kanan bawah bila `bottom`. Balik dengan -scale-x-100.
export function FloralCorner({ bottom = false, className = '' }) {
  return (
    <Art
      name={bottom ? 'corner-bottom' : 'corner'}
      width={900}
      height={900}
      className={className}
      motion={bottom ? 'float3d origin-bottom-right' : 'float3d origin-top-left'}
    />
  );
}

export function Divider({ className = '' }) {
  return (
    <svg viewBox="0 0 160 20" fill="currentColor" {...decorative(className)}>
      <path
        d="M8 10H62M98 10H152"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.800"
        opacity="0.55"
      />
      <circle cx="5" cy="10" r="1.500" />
      <circle cx="155" cy="10" r="1.500" />
      <g transform="translate(80 10)">
        {ANGLES.map((angle) => (
          <path key={angle} d="M0 0C-3-3-3.500-7 0-8.500C3.500-7 3-3 0 0Z" transform={`rotate(${angle})`} />
        ))}
        <circle r="2" fill="#E5AE57" />
      </g>
      <path d="M68 10C71 6 75 6 76 10C75 14 71 14 68 10ZM92 10C89 6 85 6 84 10C85 14 89 14 92 10Z" opacity="0.7" />
    </svg>
  );
}
