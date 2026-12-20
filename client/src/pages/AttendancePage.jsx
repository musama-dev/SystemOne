import { useMemo, useState } from 'react';
import { Clock, CheckCircle2, AlertTriangle, Percent } from 'lucide-react';
import { useHRData, formatTimeDisplay } from '../context/HRDataContext';
import StatusBadge from '../components/StatusBadge';
import StatCard from '../components/StatCard';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function AttendancePage() {
  const { attendances, employees, departments, settings, dataLoading } = useHRData();

  const [employeeFilter, setEmployeeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  function getEmployeeInfo(employeeId) {
    const emp = employees.find((e) => e._id === employeeId);
    if (!emp) return { name: 'Unknown', code: '—', department: '—' };
    const dept = departments.find((d) => d._id === emp.departmentId)?.name || '—';
    return { name: `${emp.firstName} ${emp.lastName}`, code: emp.employeeCode, department: dept };
  }

  const filtered = useMemo(() => {
    return attendances
      .filter((rec) => {
        if (employeeFilter && rec.employeeId !== employeeFilter) return false;
        if (statusFilter && rec.status !== statusFilter) return false;
        if (fromDate && rec.workDate < fromDate) return false;
        if (toDate && rec.workDate > toDate) return false;
        return true;
      })
      .sort((a, b) => b.workDate.localeCompare(a.workDate));
  }, [attendances, employeeFilter, statusFilter, fromDate, toDate]);

  if (dataLoading && attendances.length === 0) {
    return <LoadingSkeleton cards={4} rows={5} />;
  }

  const presentCount = filtered.filter((r) => r.status === 'Present').length;
  const lateCount = filtered.filter((r) => r.status === 'Late').length;
  const onTimeRate = filtered.length > 0 ? Math.round((presentCount / filtered.length) * 100) : 0;
  const hasFilters = Boolean(employeeFilter || statusFilter || fromDate || toDate);

  function clearFilters() {
    setEmployeeFilter('');
    setStatusFilter('');
    setFromDate('');
    setToDate('');
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-ink">Attendance</h2>
        <p className="mt-0.5 text-sm text-muted">
          Daily check-in and check-out records (late cutoff:{' '}
          <span className="font-mono text-xs text-ink-secondary">{settings.lateCutoffTime}</span>{' '}
          {settings.timezone}).
        </p>
      </div>

      {/* Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Entries" value={filtered.length} hint="Matching current filter" icon={Clock} tone="brand" />
        <StatCard label="Present (On Time)" value={presentCount} hint="Checked in <= 09:15 AM" icon={CheckCircle2} tone="success" />
        <StatCard label="Late Arrivals" value={lateCount} hint="Checked in after 09:15 AM" icon={AlertTriangle} tone="warning" />
        <StatCard label="Punctuality Rate" value={`${onTimeRate}%`} hint="On-time percentage" icon={Percent} tone="neutral" />
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-lg border border-line bg-surface p-3.5 shadow-card sm:grid-cols-2 lg:grid-cols-5">
        <select
          value={employeeFilter}
          onChange={(e) => setEmployeeFilter(e.target.value)}
          aria-label="Filter by employee"
          className="h-10 rounded-lg border border-line bg-canvas px-3 text-sm text-ink transition focus:border-brand-accent focus:bg-surface focus:outline-none"
        >
          <option value="">All Employees</option>
          {employees.map((e) => (
            <option key={e._id} value={e._id}>
              {e.firstName} {e.lastName} ({e.employeeCode})
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by attendance status"
          className="h-10 rounded-lg border border-line bg-canvas px-3 text-sm text-ink transition focus:border-brand-accent focus:bg-surface focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="Present">Present</option>
          <option value="Late">Late</option>
        </select>

        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          aria-label="From date"
          className="h-10 rounded-lg border border-line bg-canvas px-3 text-sm text-ink transition focus:border-brand-accent focus:bg-surface focus:outline-none"
        />

        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          aria-label="To date"
          className="h-10 rounded-lg border border-line bg-canvas px-3 text-sm text-ink transition focus:border-brand-accent focus:bg-surface focus:outline-none"
        />

        <button
          type="button"
          disabled={!hasFilters}
          onClick={clearFilters}
          className="h-10 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink-secondary transition hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          Clear Filters
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No attendance records found"
              description="Adjust your employee, status, or date filters to view records."
            />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Check In</th>
                  <th className="px-4 py-3">Check Out</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((rec) => {
                  const info = getEmployeeInfo(rec.employeeId);
                  return (
                    <tr key={rec._id} className="transition hover:bg-canvas/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={info.name} size="sm" />
                          <div>
                            <p className="font-medium text-ink">{info.name}</p>
                            <p className="font-mono text-xs text-muted">{info.code}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-md bg-subtle px-2 py-0.5 text-xs font-medium text-ink-secondary">
                          {info.department}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-medium text-ink tabular-nums">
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
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
