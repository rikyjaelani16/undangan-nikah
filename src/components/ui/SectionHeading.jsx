import { Divider } from './Ornaments';

const TONES = {
  light: {
    eyebrow: '',
    title: 'text-ink',
    divider: 'text-clay',
    description: 'text-muted',
  },
  dark: {
    eyebrow: 'text-[#E6B794]',
    title: 'text-paper',
    divider: 'text-[#E6B794]',
    description: 'text-sand/90',
  },
};

/** `tone="dark"` dipakai di atas latar moss/olive. */
export default function SectionHeading({ eyebrow, title, description, tone = 'light' }) {
  const colors = TONES[tone] ?? TONES.light;

  return (
    <header className="mb-10">
      {eyebrow && <p className={`eyebrow ${colors.eyebrow}`}>{eyebrow}</p>}
      <h2 className={`mt-3 text-[2.5rem] font-medium leading-tight ${colors.title}`}>{title}</h2>
      <Divider className={`mx-auto mt-4 h-5 w-40 ${colors.divider}`} />
      {description && (
        <p className={`mx-auto mt-4 max-w-xs text-sm leading-relaxed ${colors.description}`}>
          {description}
        </p>
      )}
    </header>
  );
}
