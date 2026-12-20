const STATUS_CONFIG = {
  Present: {
    pill: 'bg-emerald-50/80 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
  },
  Approved: {
    pill: 'bg-emerald-50/80 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
  },
  Active: {
    pill: 'bg-emerald-50/80 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
  },
  Late: {
    pill: 'bg-amber-50/80 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  Pending: {
    pill: 'bg-amber-50/80 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  HalfDay: {
    pill: 'bg-sky-50/80 text-sky-800 border-sky-200',
    dot: 'bg-sky-600',
  },
  Rejected: {
    pill: 'bg-red-50/80 text-red-800 border-red-200',
    dot: 'bg-red-600',
  },
  Absent: {
    pill: 'bg-red-50/80 text-red-800 border-red-200',
    dot: 'bg-red-600',
  },
  Inactive: {
    pill: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Inactive;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${cfg.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
