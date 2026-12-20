const SIZE_MAP = {
  sm: { box: 16, dot: 2.5, radius: 6 },
  button: { box: 18, dot: 3, radius: 7 },
  md: { box: 24, dot: 3.5, radius: 9.5 },
  page: { box: 30, dot: 4.2, radius: 12 },
  lg: { box: 34, dot: 4.6, radius: 13.5 },
};

const TONE_MAP = {
  brand: 'var(--color-brand-accent)',
  navy: 'var(--color-brand)',
  light: '#FFFFFF',
};

// 8 evenly spaced dots around a circular path with progressive opacity trail
const DOTS = [
  { angle: 0, opacity: 1 },
  { angle: 45, opacity: 0.86 },
  { angle: 90, opacity: 0.72 },
  { angle: 135, opacity: 0.58 },
  { angle: 180, opacity: 0.44 },
  { angle: 225, opacity: 0.32 },
  { angle: 270, opacity: 0.22 },
  { angle: 315, opacity: 0.14 },
];

export default function MicrosoftStyleLoader({
  size = 'md',
  tone = 'brand',
  label = '',
  stacked = false,
  className = '',
}) {
  const dims = SIZE_MAP[size] || SIZE_MAP.md;
  const color = TONE_MAP[tone] || TONE_MAP.brand;
  const isStacked = stacked || size === 'page';

  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex ${
        isStacked ? 'flex-col items-center gap-3' : 'items-center gap-2'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className="ms-orbit-ring relative inline-block shrink-0"
        style={{ width: `${dims.box}px`, height: `${dims.box}px` }}
      >
        {DOTS.map(({ angle, opacity }) => (
          <span
            key={angle}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: `${dims.dot}px`,
              height: `${dims.dot}px`,
              marginTop: `${-dims.dot / 2}px`,
              marginLeft: `${-dims.dot / 2}px`,
              borderRadius: '9999px',
              backgroundColor: color,
              opacity,
              transform: `rotate(${angle}deg) translateY(${-dims.radius}px)`,
            }}
          />
        ))}
      </span>
      {label ? (
        <span className={isStacked ? 'text-sm font-medium text-ink-secondary' : ''}>{label}</span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </span>
  );
}
