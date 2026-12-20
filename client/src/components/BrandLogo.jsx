const TEXT_SIZES = {
  sm: 'text-[19px]',
  md: 'text-[22px]',
  lg: 'text-[26px]',
};

const BAR_HEIGHTS = {
  sm: 'h-6',
  md: 'h-7',
  lg: 'h-8',
};

export default function BrandLogo({
  variant = 'light',
  iconOnly = false,
  size = 'md',
  subtitle = '',
}) {
  const isDark = variant === 'dark';

  if (iconOnly) {
    return (
      <span
        aria-label="system|one"
        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center gap-0.5 rounded-md font-sans text-[13px] tracking-tight select-none ${
          isDark
            ? 'bg-[#21356E] text-white ring-1 ring-white/15'
            : 'bg-[#182957] text-white'
        }`}
      >
        <span className="font-normal">s</span>
        <span className="h-4 w-[1.25px] bg-white/85" aria-hidden="true" />
        <span className="font-bold">1</span>
      </span>
    );
  }

  const textSize = TEXT_SIZES[size] || TEXT_SIZES.md;
  const barHeight = BAR_HEIGHTS[size] || BAR_HEIGHTS.md;

  return (
    <span className="inline-flex flex-col select-none">
      <span
        aria-label="system|one"
        className={`inline-flex items-center leading-none tracking-[-0.02em] ${textSize} ${
          isDark ? 'text-white' : 'text-[#182957]'
        }`}
      >
        <span className="font-normal">system</span>
        <span
          className={`mx-2 inline-block w-[1.5px] ${barHeight} ${
            isDark ? 'bg-white/90' : 'bg-[#182957]'
          }`}
          aria-hidden="true"
        />
        <span className="font-bold">one</span>
      </span>
      {subtitle && (
        <span
          className={`mt-1 text-[11px] font-normal tracking-normal ${
            isDark ? 'text-slate-300/80' : 'text-muted'
          }`}
        >
          {subtitle}
        </span>
      )}
    </span>
  );
}
