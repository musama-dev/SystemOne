import { useMemo, useState } from 'react';
import { CalendarDays, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHRData } from '../context/HRDataContext';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import LoadingDots from '../components/common/LoadingDots';

const LEAVE_TYPES = ['Casual', 'Sick', 'Annual', 'Unpaid'];

function countDays(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  return Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1);
}

export default function MyLeavesPage() {
  const { user } = useAuth();
  const { leaves, dataLoading, submitLeave } = useHRData();

  const [leaveType, setLeaveType] = useState('Casual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const myLeaves = useMemo(
    () =>
      leaves
        .filter((lv) => lv.employeeId === user?.employeeId)
        .sort((a, b) => b.startDate.localeCompare(a.startDate)),
    [leaves, user?.employeeId]
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    setSubmitting(true);
    try {
      await submitLeave({
        leaveType,
        startDate,
        endDate,
        reason,
      });
      setStartDate('');
      setEndDate('');
      setReason('');
      setFeedback({ type: 'success', message: 'Leave request submitted for HR review.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  if (dataLoading && myLeaves.length === 0) {
    return <LoadingSkeleton rows={4} />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-ink">My Leaves</h2>
        <p className="mt-0.5 text-sm text-muted">
          Submit leave requests and check approval status.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Apply Form */}
        <section className="h-fit rounded-lg border border-line bg-surface p-5 shadow-card lg:col-span-1">
          <div className="border-b border-line pb-3">
            <h3 className="text-sm font-semibold text-ink">New Leave Request</h3>
            <p className="mt-0.5 text-xs text-muted">Overlapping dates are checked on submit</p>
          </div>

          {feedback.message && (
            <div
              role="status"
              className={`mt-4 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs ${
                feedback.type === 'error'
                  ? 'border-red-200 bg-red-50 text-danger'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink-secondary">
                Leave Type <span className="text-danger">*</span>
              </label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
                className="mt-1.5 block h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15"
              >
                {LEAVE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  Start Date <span className="text-danger">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1.5 block h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  End Date <span className="text-danger">*</span>
                </label>
                <input
                  type="date"
                  required
                  min={startDate || undefined}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1.5 block h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-secondary">
                Reason <span className="text-danger">*</span>
              </label>
              <textarea
                rows={3}
                required
                maxLength={300}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Briefly state the reason for leave"
                className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-slate-400 transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15"
              />
              <p className="mt-1 text-right font-mono text-[11px] text-muted tabular-nums">
                {reason.length}/300
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 w-full items-center justify-center rounded-md bg-brand px-4 text-sm font-medium text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
            >
              {submitting ? (
                <LoadingDots size="button" tone="light" label="Submitting request..." />
              ) : (
                'Submit Leave Request'
              )}
            </button>
          </form>
        </section>

        {/* My Requests List */}
        <section className="overflow-hidden rounded-lg border border-line bg-surface shadow-card lg:col-span-2">
          <div className="border-b border-line px-5 py-4">
            <h3 className="text-sm font-semibold text-ink">Leave History</h3>
            <p className="text-xs text-muted">
              {myLeaves.length} total request{myLeaves.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="overflow-x-auto">
            {myLeaves.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No leave requests submitted"
                description="Use the form on the left to submit your first leave request."
              />
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-4 py-3">Dates</th>
                    <th className="px-4 py-3">Reason & HR Note</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {myLeaves.map((lv) => (
                    <tr key={lv._id} className="transition hover:bg-canvas/70">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-ink">{lv.leaveType}</p>
                        <p className="font-mono text-xs text-muted tabular-nums">
                          {countDays(lv.startDate, lv.endDate)} day(s)
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-ink-secondary tabular-nums">
                        {lv.startDate}
                        {lv.endDate !== lv.startDate ? ` → ${lv.endDate}` : ''}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-sm text-ink-secondary">{lv.reason}</p>
                        {lv.reviewerComment && (
                          <p className="mt-1 text-xs text-muted">
                            <span className="font-medium text-ink-secondary">
                              {lv.reviewedBy}:
                            </span>{' '}
                            {lv.reviewerComment}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <StatusBadge status={lv.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
