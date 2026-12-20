const AVATAR_TONES = [
  'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  'bg-slate-100 text-slate-700 border-slate-200/80',
  'bg-sky-50 text-sky-700 border-sky-200/70',
  'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  'bg-amber-50 text-amber-800 border-amber-200/70',
];

const SIZES = {
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-8 w-8 text-xs',
  lg: 'h-11 w-11 text-sm',
};

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getToneIndex(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_TONES.length;
  }
  return Math.abs(hash);
}

export default function Avatar({ name = '', size = 'md' }) {
  const tone = AVATAR_TONES[getToneIndex(name)];
  const sizeClass = SIZES[size] || SIZES.md;

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-semibold tracking-tight select-none ${tone} ${sizeClass}`}
    >
      {getInitials(name)}
    </span>
  );
}
