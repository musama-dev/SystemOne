import { useMemo, useState } from 'react';
import { Clock, CalendarDays, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useHRData } from '../context/HRDataContext';
import StatCard from '../components/StatCard';
import LoadingSkeleton from '../components/LoadingSkeleton';

const LEAVE_TYPES = ['Casual', 'Sick', 'Annual', 'Unpaid'];

export default function ReportsPage() {
  const { attendances, leaves, employees, departments, dataLoading } = useHRData();

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');

  const deptEmployeeIds = useMemo(() => {
    if (!departmentFilter) return null;
    return new Set(
      employees.filter((e) => e.departmentId === departmentFilter).map((e) => e._id)
    );
  }, [employees, departmentFilter]);

  const filteredAttendance = useMemo(() => {
    return attendances.filter((rec) => {
      if (deptEmployeeIds && !deptEmployeeIds.has(rec.employeeId)) return false;
      if (fromDate && rec.workDate < fromDate) return false;
      if (toDate && rec.workDate > toDate) return false;
      return true;
    });
  }, [attendances, deptEmployeeIds, fromDate, toDate]);

  const filteredLeaves = useMemo(() => {
    return leaves.filter((lv) => {
      if (deptEmployeeIds && !deptEmployeeIds.has(lv.employeeId)) return false;
      if (fromDate && lv.endDate < fromDate) return false;
      if (toDate && lv.startDate > toDate) return false;
      return true;
    });
  }, [leaves, deptEmployeeIds, fromDate, toDate]);

  const visibleDepartments = departmentFilter
    ? departments.filter((d) => d._id === departmentFilter)
    : departments;

  const deptBreakdown = useMemo(() => {
    return visibleDepartments.map((dept) => {
      const empIds = new Set(
        employees.filter((e) => e.departmentId === dept._id).map((e) => e._id)
      );
      const recs = filteredAttendance.filter((r) => empIds.has(r.employeeId));
      const present = recs.filter((r) => r.status === 'Present').length;
      const late = recs.filter((r) => r.status === 'Late').length;
      const rate = recs.length > 0 ? Math.round((present / recs.length) * 100) : 0;
      return {
        _id: dept._id,
        name: dept.name,
        total: recs.length,
        present,
        late,
        rate,
      };
    });
  }, [visibleDepartments, employees, filteredAttendance]);

  const leaveBreakdown = useMemo(() => {
    return LEAVE_TYPES.map((type) => {
      const list = filteredLeaves.filter((lv) => lv.leaveType === type);
      return {
        type,
        total: list.length,
        pending: list.filter((lv) => lv.status === 'Pending').length,
        approved: list.filter((lv) => lv.status === 'Approved').length,
        rejected: list.filter((lv) => lv.status === 'Rejected').length,
      };
    });
  }, [filteredLeaves]);

  if (dataLoading && departments.length === 0) {
    return <LoadingSkeleton cards={4} rows={4} />;
  }

  const totalAttendance = filteredAttendance.length;
  const presentCount = filteredAttendance.filter((r) => r.status === 'Present').length;
  const lateCount = filteredAttendance.filter((r) => r.status === 'Late').length;
  const punctualityPct =
    totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;
  const hasFilters = Boolean(fromDate || toDate || departmentFilter);

  return (
    <div className="space-y-6">
      {/* Header + Filter Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-ink">Reports</h2>
          <p className="mt-0.5 text-sm text-muted">
            View employee, attendance and leave statistics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            aria-label="Filter report by department"
            className="h-9 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink shadow-card focus:border-brand-accent focus:outline-none"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="Report start date"
            className="h-9 rounded-lg border border-line bg-surface px-3 text-xs text-ink shadow-card focus:border-brand-accent focus:outline-none"
          />
          <span className="text-xs text-muted">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-label="Report end date"
            className="h-9 rounded-lg border border-line bg-surface px-3 text-xs text-ink shadow-card focus:border-brand-accent focus:outline-none"
          />
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setFromDate('');
                setToDate('');
                setDepartmentFilter('');
              }}
              className="h-9 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-muted transition hover:bg-subtle hover:text-ink cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Attendance Entries"
          value={totalAttendance}
          hint={`${presentCount} present · ${lateCount} late`}
          icon={Clock}
          tone="brand"
        />
        <StatCard
          label="On-Time Punctuality"
          value={`${punctualityPct}%`}
          hint="Check-ins on or before 09:15 AM"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Total Leave Requests"
          value={filteredLeaves.length}
          hint={`${filteredLeaves.filter((l) => l.status === 'Approved').length} approved`}
          icon={CalendarDays}
          tone="neutral"
        />
        <StatCard
          label="Pending Leaves"
          value={filteredLeaves.filter((l) => l.status === 'Pending').length}
          hint="Awaiting HR decision"
          icon={AlertTriangle}
          tone="warning"
        />
      </div>

      {/* Breakdown Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
          <div className="border-b border-line px-5 py-4">
            <h3 className="text-sm font-semibold text-ink">Attendance by Department</h3>
            <p className="text-xs text-muted">Present vs. late check-ins and on-time percentage</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-4 py-3">Present</th>
                  <th className="px-4 py-3">Late</th>
                  <th className="px-5 py-3 text-right">On-Time Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {deptBreakdown.map((row) => (
                  <tr key={row._id} className="transition hover:bg-canvas/70">
                    <td className="px-5 py-3.5 font-medium text-ink">{row.name}</td>
                    <td className="px-4 py-3.5 font-mono text-xs font-medium text-emerald-700 tabular-nums">
                      {row.present}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-medium text-amber-700 tabular-nums">
                      {row.late}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2.5">
                        <div className="h-2 w-20 overflow-hidden rounded-full bg-subtle">
                          <div
                            className="h-full rounded-full bg-brand-accent"
                            style={{ width: `${row.rate}%` }}
                          />
                        </div>
                        <span className="w-9 font-mono text-xs font-medium text-ink-secondary tabular-nums">
                          {row.rate}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
          <div className="border-b border-line px-5 py-4">
            <h3 className="text-sm font-semibold text-ink">Leaves by Type & Status</h3>
            <p className="text-xs text-muted">Distribution across leave categories</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3">Leave Type</th>
                  <th className="px-4 py-3">Pending</th>
                  <th className="px-4 py-3">Approved</th>
                  <th className="px-4 py-3">Rejected</th>
                  <th className="px-5 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {leaveBreakdown.map((row) => (
                  <tr key={row.type} className="transition hover:bg-canvas/70">
                    <td className="px-5 py-3.5 font-medium text-ink">{row.type}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-amber-700 tabular-nums">
                      {row.pending}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-emerald-700 tabular-nums">
                      {row.approved}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-danger tabular-nums">
                      {row.rejected}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-ink tabular-nums">
                      {row.total}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-line bg-canvas/80 text-xs font-semibold text-ink">
                <tr>
                  <td className="px-5 py-3">Total</td>
                  <td className="px-4 py-3 font-mono text-amber-700 tabular-nums">
                    {filteredLeaves.filter((l) => l.status === 'Pending').length}
                  </td>
                  <td className="px-4 py-3 font-mono text-emerald-700 tabular-nums">
                    {filteredLeaves.filter((l) => l.status === 'Approved').length}
                  </td>
                  <td className="px-4 py-3 font-mono text-danger tabular-nums">
                    {filteredLeaves.filter((l) => l.status === 'Rejected').length}
                  </td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums">
                    {filteredLeaves.length}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
