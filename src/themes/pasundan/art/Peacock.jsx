// Merak berdiri menghadap kanan, ekornya menjuntai ke kiri bawah. Koordinat lanskap 400x800.

const ORIGIN = [96, 674];
// [ujung x, ujung y, kontrol x, kontrol y]
const FEATHERS = [
  [-14, 660, 40, 652],
  [-8, 688, 40, 668],
  [0, 714, 44, 690],
  [12, 738, 52, 704],
  [32, 756, 64, 714],
  [58, 766, 80, 720],
  [84, 770, 94, 724],
];

function Feather({ ex, ey, cx, cy }) {
  const d = `M${ORIGIN[0]} ${ORIGIN[1]}Q${cx} ${cy} ${ex} ${ey}`;
  const angle = (Math.atan2(ey - cy, ex - cx) * 180) / Math.PI;
  return (
    <g>
      <path d={d} fill="none" stroke="#86A890" strokeWidth="9" strokeLinecap="round" opacity="0.35" />
      <path d={d} fill="none" stroke="#3F6A5C" strokeWidth="1" />
      <g transform={`translate(${ex} ${ey}) rotate(${angle})`}>
        <ellipse rx="7" ry="5" fill="#C9A86A" stroke="#7A6A3A" strokeWidth="0.4" />
        <ellipse cx="0.5" rx="4.6" ry="3.4" fill="#3F7F7A" />
        <ellipse cx="1" rx="2.2" ry="1.7" fill="#24384F" />
      </g>
    </g>
  );
}

export default function Peacock() {
  return (
    <g>
      {FEATHERS.map(([ex, ey, cx, cy]) => (
        <Feather key={`${ex}${ey}`} ex={ex} ey={ey} cx={cx} cy={cy} />
      ))}

      {/* Kaki. */}
      <path d="M106 686L104 706M104 706l-5 3M104 706l4 3M115 686L117 706M117 706l-4 3M117 706l5 3" stroke="#8C6A45" strokeWidth="1.3" strokeLinecap="round" />

      {/* Badan, sayap, dan leher. */}
      <path d="M90 678C82 662 92 644 108 644C122 644 130 658 124 672C118 686 98 690 90 678Z" fill="#3F6F78" stroke="#284A50" strokeWidth="0.8" />
      <path d="M96 672C100 660 112 652 124 658C118 670 108 676 96 676Z" fill="#8FA77E" stroke="#4F6B4C" strokeWidth="0.6" />
      <path d="M102 668q4-4 8 0M108 664q4-4 8 0M106 672q4-4 8 0M112 668q3-3 6 0" fill="none" stroke="#4F6B4C" strokeWidth="0.6" />
      <path d="M114 648C110 634 112 620 118 612C121 607 127 606 130 610C132 615 127 618 125 624C123 632 123 640 122 648Z" fill="#3B6E86" stroke="#284A50" strokeWidth="0.7" />
      <path d="M118 640C117 630 118 622 122 616" fill="none" stroke="#6FA0B0" strokeWidth="0.8" />

      {/* Kepala dan jambul. */}
      <circle cx="128" cy="610" r="5" fill="#3B6E86" stroke="#284A50" strokeWidth="0.6" />
      <path d="M126 608.5h6" stroke="#F3EEE2" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="129.5" cy="609" r="0.9" fill="#1E2A30" />
      <path d="M132 610L139 612L132 613.5Z" fill="#C9A86A" />
      <g stroke="#3B6E86" strokeWidth="0.6">
        <path d="M127 605L122 594M128 605L127 593M129 605L132 594" />
      </g>
      <g fill="#3B6E86">
        <circle cx="122" cy="594" r="1.4" />
        <circle cx="127" cy="593" r="1.4" />
        <circle cx="132" cy="594" r="1.4" />
      </g>
    </g>
  );
}
