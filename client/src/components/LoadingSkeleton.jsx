import LoadingDots from './common/LoadingDots';

export default function LoadingSkeleton({ rows = 4, cards = 0, label = 'Loading records...' }) {
  return (
    <div className="space-y-5" aria-busy="true" aria-label={label}>
      <div className="flex items-center justify-between">
        <LoadingDots size="sm" label={label} className="text-xs font-medium text-muted" />
      </div>
      {cards > 0 && (
        <div className="grid gap-4 animate-pulse sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: cards }).map((_, idx) => (
            <div key={idx} className="rounded-lg border border-line bg-surface p-4">
              <div className="h-3 w-24 rounded bg-subtle" />
              <div className="mt-3.5 h-7 w-16 rounded bg-subtle" />
              <div className="mt-2 h-3 w-32 rounded bg-subtle" />
            </div>
          ))}
        </div>
      )}
      <div className="overflow-hidden rounded-lg border border-line bg-surface animate-pulse">
        <div className="border-b border-line bg-canvas px-5 py-3">
          <div className="h-3.5 w-36 rounded bg-subtle" />
        </div>
        <div className="divide-y divide-line">
          {Array.from({ length: rows }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-subtle" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-32 rounded bg-subtle" />
                  <div className="h-2.5 w-24 rounded bg-subtle" />
                </div>
              </div>
              <div className="h-5 w-16 rounded bg-subtle" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
