import { useEffect, useMemo, useState } from 'react';
import { Check, X as XIcon, Search, AlertCircle, CalendarDays } from 'lucide-react';
import { useHRData } from '../context/HRDataContext';
import StatusBadge from '../components/StatusBadge';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import LoadingDots from '../components/common/LoadingDots';

export default function LeavesPage() {
  const { leaves, employees, departments, dataLoading, reviewLeave } = useHRData();

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [reviewModal, setReviewModal] = useState(null);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!reviewModal) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') setReviewModal(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reviewModal]);

  function getEmployeeInfo(employeeId) {
    const emp = employees.find((e) => e._id === employeeId);
    if (!emp) return { name: 'Unknown', code: '—', department: '—' };
    const dept = departments.find((d) => d._id === emp.departmentId)?.name || '—';
    return { name: `${emp.firstName} ${emp.lastName}`, code: emp.employeeCode, department: dept };
  }

  const statusCounts = useMemo(() => {
    return {
      All: leaves.length,
      Pending: leaves.filter((l) => l.status === 'Pending').length,
      Approved: leaves.filter((l) => l.status === 'Approved').length,
      Rejected: leaves.filter((l) => l.status === 'Rejected').length,
    };
  }, [leaves]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leaves
      .filter((lv) => {
        if (statusFilter !== 'All' && lv.status !== statusFilter) return false;
        if (!q) return true;
        const info = getEmployeeInfo(lv.employeeId);
        return (
          info.name.toLowerCase().includes(q) ||
          info.code.toLowerCase().includes(q) ||
          lv.leaveType.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.status === 'Pending' && b.status !== 'Pending') return -1;
        if (a.status !== 'Pending' && b.status === 'Pending') return 1;
        return b.startDate.localeCompare(a.startDate);
      });
  }, [leaves, statusFilter, search, employees, departments]);

  function openReview(leave, decision) {
    setError('');
    setComment('');
    setReviewModal({ leave, decision });
  }

  async function handleConfirmReview(e) {
    e.preventDefault();
    if (!reviewModal) return;
    setSubmitting(true);
    try {
      await reviewLeave({
        leaveId: reviewModal.leave._id,
        decision: reviewModal.decision,
        reviewerComment: comment,
      });
      setReviewModal(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (dataLoading && leaves.length === 0) {
    return <LoadingSkeleton rows={5} />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-ink">Leave Requests</h2>
        <p className="mt-0.5 text-sm text-muted">
          Review pending time-off requests and view decision history.
        </p>
      </div>

      {/* Segmented Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface p-3 shadow-card">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-canvas p-1">
          {['All', 'Pending', 'Approved', 'Rejected'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                statusFilter === status
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <span>{status}</span>
              <span className="font-mono text-[11px] text-muted tabular-nums">
                {statusCounts[status]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee or type…"
            className="h-9 w-full rounded-lg border border-line bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-slate-400 transition focus:border-brand-accent focus:bg-surface focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No leave requests match this filter"
              description="Try switching status tabs or clearing your search."
            />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-4 py-3">Type & Dates</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((lv) => {
                  const info = getEmployeeInfo(lv.employeeId);
                  return (
                    <tr key={lv._id} className="transition hover:bg-canvas/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={info.name} size="sm" />
                          <div>
                            <p className="font-medium text-ink">{info.name}</p>
                            <p className="text-xs text-muted">
                              {info.code} · {info.department}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-ink">{lv.leaveType}</p>
                        <p className="font-mono text-xs text-muted tabular-nums">
                          {lv.startDate}
                          {lv.endDate !== lv.startDate ? ` → ${lv.endDate}` : ''}
                        </p>
                      </td>
                      <td className="max-w-xs px-4 py-3.5">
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
                      <td className="px-4 py-3.5">
                        <StatusBadge status={lv.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {lv.status === 'Pending' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openReview(lv, 'Approved')}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => openReview(lv, 'Rejected')}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-danger transition hover:bg-red-100 cursor-pointer"
                            >
                              <XIcon className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="font-mono text-xs text-muted tabular-nums">
                            {lv.reviewedAt || 'Reviewed'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Review Confirmation Modal */}
      {reviewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setReviewModal(null)}
        >
          <div
            className="animate-modal w-full max-w-md rounded-lg border border-line bg-surface p-6 shadow-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line pb-3.5">
              <h3 className="text-base font-semibold text-ink">
                {reviewModal.decision === 'Approved' ? 'Approve' : 'Reject'} Leave Request
              </h3>
              <button
                type="button"
                onClick={() => setReviewModal(null)}
                className="rounded-lg p-1 text-muted hover:bg-subtle hover:text-ink cursor-pointer"
                aria-label="Close modal"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleConfirmReview} className="mt-4 space-y-4">
              <div className="rounded-lg border border-line bg-canvas p-3.5 text-xs">
                <p className="font-semibold text-ink">
                  {getEmployeeInfo(reviewModal.leave.employeeId).name} ·{' '}
                  {reviewModal.leave.leaveType} Leave
                </p>
                <p className="mt-1 font-mono text-muted tabular-nums">
                  {reviewModal.leave.startDate} to {reviewModal.leave.endDate}
                </p>
                <p className="mt-1.5 text-ink-secondary">{reviewModal.leave.reason}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  Reviewer Comment (optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={250}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add an optional note visible to the employee"
                  className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-slate-400 transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15"
                />
              </div>

              <div className="flex justify-end gap-2.5 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setReviewModal(null)}
                  className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink-secondary hover:bg-subtle cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer ${
                    reviewModal.decision === 'Approved'
                      ? 'bg-emerald-700 hover:bg-emerald-800'
                      : 'bg-danger hover:bg-red-800'
                  }`}
                >
                  {submitting ? (
                    <LoadingDots
                      size="button"
                      tone="light"
                      label={
                        reviewModal.decision === 'Approved'
                          ? 'Processing approval...'
                          : 'Processing rejection...'
                      }
                    />
                  ) : (
                    `Confirm ${reviewModal.decision === 'Approved' ? 'Approval' : 'Rejection'}`
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
