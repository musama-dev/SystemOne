import { useMemo, useState } from 'react';
import { LogIn, LogOut, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHRData, getTodayWorkDate, formatTimeDisplay } from '../context/HRDataContext';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import LoadingDots from '../components/common/LoadingDots';

export default function MyAttendancePage() {
  const { user } = useAuth();
  const { attendances, settings, dataLoading, checkIn, checkOut } = useHRData();

  const [monthFilter, setMonthFilter] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [busy, setBusy] = useState(false);

  const today = getTodayWorkDate();
  const myRecords = useMemo(
    () =>
      attendances
        .filter((a) => a.employeeId === user?.employeeId)
        .sort((a, b) => b.workDate.localeCompare(a.workDate)),
    [attendances, user?.employeeId]
  );

  const todayRecord = myRecords.find((a) => a.workDate === today);

  const filteredRecords = useMemo(() => {
    if (!monthFilter) return myRecords;
    return myRecords.filter((a) => a.workDate.startsWith(monthFilter));
  }, [myRecords, monthFilter]);

  async function handleCheckIn() {
    setFeedback({ type: '', message: '' });
    setBusy(true);
    try {
      const rec = await checkIn();
      setFeedback({
        type: 'success',
        message: `Checked in at ${formatTimeDisplay(rec.checkIn)} (${rec.status}).`,
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function handleCheckOut() {
    setFeedback({ type: '', message: '' });
    setBusy(true);
    try {
      await checkOut();
      setFeedback({ type: 'success', message: 'Checked out successfully for today.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setBusy(false);
    }
  }

  if (dataLoading && myRecords.length === 0) {
    return <LoadingSkeleton rows={4} />;
  }

  return (
    <div className="space-y-6">
      {/* Today's Shift Card */}
      <div className="rounded-lg border border-line bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-muted">
              Today · <span className="font-mono text-ink-secondary">{today}</span>
            </p>
            <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-ink">
              Daily Attendance
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Check-ins up to{' '}
              <span className="font-mono text-ink-secondary">{settings.lateCutoffTime}</span> (
              {settings.timezone}) are marked Present; later check-ins are marked Late.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!todayRecord && (
              <button
                type="button"
                disabled={busy}
                onClick={handleCheckIn}
                className="inline-flex h-9 items-center gap-2 rounded-md bg-brand px-4 text-sm font-medium text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
              >
                {busy ? (
                  <LoadingDots size="button" tone="light" label="Checking in..." />
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    Check In
                  </>
                )}
              </button>
            )}

            {todayRecord && !todayRecord.checkOut && (
              <>
                <StatusBadge status={todayRecord.status} />
                <span className="rounded-md border border-line bg-canvas px-3 py-1.5 font-mono text-xs text-ink-secondary tabular-nums">
                  In: {formatTimeDisplay(todayRecord.checkIn)}
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCheckOut}
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-line-strong bg-surface px-4 text-sm font-medium text-ink transition hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
                >
                  {busy ? (
                    <LoadingDots size="button" tone="brand" label="Checking out..." />
                  ) : (
                    <>
                      <LogOut className="h-4 w-4" />
                      Check Out
                    </>
                  )}
                </button>
              </>
            )}

            {todayRecord && todayRecord.checkOut && (
              <div className="flex items-center gap-2.5">
                <StatusBadge status={todayRecord.status} />
                <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 font-mono text-xs font-medium text-emerald-800 tabular-nums">
                  {formatTimeDisplay(todayRecord.checkIn)} –{' '}
                  {formatTimeDisplay(todayRecord.checkOut)}
                </span>
              </div>
            )}
          </div>
        </div>

        {feedback.message && (
          <div
            role="status"
            className={`mt-4 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-sm ${
              feedback.type === 'error'
                ? 'border-red-200 bg-red-50 text-danger'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            {feedback.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </div>

      {/* Attendance History */}
      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-ink">Attendance History</h3>
            <p className="text-xs text-muted">
              {filteredRecords.length} record{filteredRecords.length === 1 ? '' : 's'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              aria-label="Filter by month"
              className="h-9 rounded-lg border border-line bg-canvas px-3 text-xs text-ink transition focus:border-brand-accent focus:bg-surface focus:outline-none"
            />
            {monthFilter && (
              <button
                type="button"
                onClick={() => setMonthFilter('')}
                className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-subtle hover:text-ink cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredRecords.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No attendance records for this period"
              description="Select another month or clear the filter to view all your attendance logs."
            />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-4 py-3">Check In</th>
                  <th className="px-4 py-3">Check Out</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredRecords.map((rec) => (
                  <tr key={rec._id} className="transition hover:bg-canvas/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-ink tabular-nums">
                      {rec.workDate}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-ink-secondary tabular-nums">
                      {formatTimeDisplay(rec.checkIn)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-muted tabular-nums">
                      {formatTimeDisplay(rec.checkOut)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <StatusBadge status={rec.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
