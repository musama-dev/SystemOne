import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Building2,
  Clock,
  CalendarDays,
  LogIn,
  LogOut,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHRData, getTodayWorkDate, formatTimeDisplay } from '../context/HRDataContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import LoadingDots from '../components/common/LoadingDots';

function AdminHRDashboard({ role }) {
  const { employees, departments, attendances, leaves, users, settings, dataLoading } = useHRData();
  const today = getTodayWorkDate();
  const isAdmin = role === 'Admin';

  if (dataLoading && employees.length === 0) {
    return <LoadingSkeleton cards={4} rows={4} />;
  }

  const activeEmployees = employees.filter((e) => e.employmentStatus === 'Active');
  const activeDepartments = departments.filter((d) => d.isActive);
  const todayAttendance = attendances.filter((a) => a.workDate === today);
  const todayPresent = todayAttendance.filter((a) => a.status === 'Present').length;
  const todayLate = todayAttendance.filter((a) => a.status === 'Late').length;
  const attendanceRate =
    activeEmployees.length > 0
      ? Math.round((todayAttendance.length / activeEmployees.length) * 100)
      : 0;

  const pendingLeavesCount = leaves.filter((lv) => lv.status === 'Pending').length;
  const approvedLeavesCount = leaves.filter((lv) => lv.status === 'Approved').length;
  const rejectedLeavesCount = leaves.filter((lv) => lv.status === 'Rejected').length;
  const totalLeaves = leaves.length;

  const recentLeaves = [...leaves].slice(0, 5);

  const deptDistribution = activeDepartments
    .map((dept) => {
      const count = activeEmployees.filter((e) => e.departmentId === dept._id).length;
      const pct = activeEmployees.length > 0 ? Math.round((count / activeEmployees.length) * 100) : 0;
      return { _id: dept._id, name: dept.name, count, pct };
    })
    .sort((a, b) => b.count - a.count);

  function getEmployeeMeta(employeeId) {
    const emp = employees.find((e) => e._id === employeeId);
    if (!emp) return { name: 'Unknown', department: '—' };
    const dept = departments.find((d) => d._id === emp.departmentId)?.name || '—';
    return { name: `${emp.firstName} ${emp.lastName}`, department: dept };
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-ink">
            {isAdmin ? 'Overview' : 'HR Overview'}
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            Here&apos;s your workforce overview for today (
            <span className="font-mono text-xs text-ink-secondary">{today}</span>).
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin ? (
            <>
              <Link
                to="/settings"
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink-secondary transition hover:border-line-strong hover:bg-subtle"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-muted" />
                Settings
              </Link>
              <Link
                to="/users"
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand px-3.5 text-xs font-medium text-white transition hover:bg-brand-hover"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Users & Roles
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/leaves"
                className="inline-flex h-9 items-center rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink-secondary transition hover:border-line-strong hover:bg-subtle"
              >
                Review Leaves ({pendingLeavesCount})
              </Link>
              <Link
                to="/employees"
                className="inline-flex h-9 items-center rounded-md bg-brand px-3.5 text-xs font-medium text-white transition hover:bg-brand-hover"
              >
                Employees
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Admin Access & Policy Summary */}
      {isAdmin && (
        <section className="grid gap-4 rounded-lg border border-line bg-surface p-4 shadow-card sm:grid-cols-3">
          <div className="sm:border-r sm:border-line sm:pr-4">
            <p className="text-xs font-medium text-muted">Active Login Accounts</p>
            <p className="mt-1 font-mono text-base font-semibold text-ink tabular-nums">
              {users.filter((u) => u.isActive).length}{' '}
              <span className="font-sans text-xs font-normal text-muted">of {users.length} users</span>
            </p>
          </div>
          <div className="sm:border-r sm:border-line sm:pr-4">
            <p className="text-xs font-medium text-muted">Staff Without Login</p>
            <p className="mt-1 font-mono text-base font-semibold text-ink tabular-nums">
              {activeEmployees.filter((e) => !e.userId).length}{' '}
              <span className="font-sans text-xs font-normal text-muted">active employees</span>
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted">Late Check-In Cutoff</p>
            <p className="mt-1 font-mono text-base font-semibold text-ink tabular-nums">
              {settings.lateCutoffTime}{' '}
              <span className="font-sans text-xs font-normal text-muted">{settings.timezone}</span>
            </p>
          </div>
        </section>
      )}

      {/* Primary Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active Employees"
          value={activeEmployees.length}
          hint={`${employees.length} total in directory`}
          icon={Users}
        />
        <StatCard
          label="Active Departments"
          value={activeDepartments.length}
          hint="Assigned teams"
          icon={Building2}
        />
        <StatCard
          label="Present Today"
          value={todayAttendance.length}
          hint={`${attendanceRate}% checked in (${todayPresent} on time, ${todayLate} late)`}
          icon={Clock}
        />
        <StatCard
          label="Pending Leave Requests"
          value={pendingLeavesCount}
          hint={pendingLeavesCount > 0 ? 'Awaiting review' : 'No pending requests'}
          icon={CalendarDays}
        />
      </div>

      {/* Distribution Row */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-lg border border-line bg-surface p-5 shadow-card lg:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-ink">Employees by Department</h3>
              <p className="mt-0.5 text-xs text-muted">Active headcount across departments</p>
            </div>
            <Link to="/departments" className="text-xs font-medium text-brand-accent hover:underline">
              Departments
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {deptDistribution.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted">
                Add a department to track headcount distribution.
              </p>
            ) : (
              deptDistribution.map((dept) => (
                <div key={dept._id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{dept.name}</span>
                    <span className="font-mono text-muted tabular-nums">
                      {dept.count} ({dept.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                    <div
                      className="h-full rounded-full bg-brand-accent"
                      style={{ width: `${Math.max(dept.pct, dept.count > 0 ? 5 : 0)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-lg border border-line bg-surface p-5 shadow-card lg:col-span-2">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-ink">Leave Requests by Status</h3>
                <p className="mt-0.5 text-xs text-muted">Current approval breakdown</p>
              </div>
              <Link to="/reports" className="text-xs font-medium text-brand-accent hover:underline">
                Reports
              </Link>
            </div>

            <div className="mt-4 space-y-3.5">
              {[
                { label: 'Pending', count: pendingLeavesCount, color: 'bg-amber-500' },
                { label: 'Approved', count: approvedLeavesCount, color: 'bg-emerald-600' },
                { label: 'Rejected', count: rejectedLeavesCount, color: 'bg-red-600' },
              ].map((item) => {
                const pct = totalLeaves > 0 ? Math.round((item.count / totalLeaves) * 100) : 0;
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink-secondary">{item.label}</span>
                      <span className="font-mono text-muted tabular-nums">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${Math.max(pct, item.count > 0 ? 5 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
            <span>Total requests</span>
            <span className="font-mono font-semibold text-ink tabular-nums">{totalLeaves}</span>
          </div>
        </section>
      </div>

      {/* Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h3 className="text-sm font-semibold text-ink">Recent Leave Requests</h3>
            <Link
              to="/leaves"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-accent hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            {recentLeaves.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No leave requests yet"
                description="Employee leave submissions will appear here."
              />
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-2.5">Employee</th>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5">Start</th>
                    <th className="px-5 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {recentLeaves.map((leave) => {
                    const meta = getEmployeeMeta(leave.employeeId);
                    return (
                      <tr key={leave._id} className="transition hover:bg-canvas/70">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={meta.name} size="sm" />
                            <div>
                              <p className="font-medium text-ink">{meta.name}</p>
                              <p className="text-xs text-muted">{meta.department}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-ink-secondary">{leave.leaveType}</td>
                        <td className="px-4 py-3 font-mono text-xs text-muted tabular-nums">
                          {leave.startDate}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <StatusBadge status={leave.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h3 className="text-sm font-semibold text-ink">Today&apos;s Check-Ins</h3>
            <Link
              to="/attendance"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-accent hover:underline"
            >
              Attendance log <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            {todayAttendance.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No check-ins recorded today"
                description="Today's employee attendance entries will appear here."
              />
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-2.5">Employee</th>
                    <th className="px-4 py-2.5">Check In</th>
                    <th className="px-5 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {todayAttendance.map((row) => {
                    const meta = getEmployeeMeta(row.employeeId);
                    return (
                      <tr key={row._id} className="transition hover:bg-canvas/70">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={meta.name} size="sm" />
                            <div>
                              <p className="font-medium text-ink">{meta.name}</p>
                              <p className="text-xs text-muted">{meta.department}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-muted tabular-nums">
                          {formatTimeDisplay(row.checkIn)}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <StatusBadge status={row.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function EmployeeDashboard({ user }) {
  const { attendances, leaves, checkIn, checkOut, dataLoading } = useHRData();
  const [shiftBusy, setShiftBusy] = useState(false);
  const today = getTodayWorkDate();

  if (dataLoading && attendances.length === 0 && leaves.length === 0) {
    return <LoadingSkeleton cards={4} rows={4} />;
  }

  const myAttendance = attendances
    .filter((a) => a.employeeId === user.employeeId)
    .sort((a, b) => b.workDate.localeCompare(a.workDate));
  const todayRecord = myAttendance.find((a) => a.workDate === today);

  const myLeaves = leaves
    .filter((lv) => lv.employeeId === user.employeeId)
    .sort((a, b) => b.startDate.localeCompare(a.startDate));

  const presentCount = myAttendance.filter((a) => a.status === 'Present').length;
  const lateCount = myAttendance.filter((a) => a.status === 'Late').length;
  const pendingLeavesCount = myLeaves.filter((lv) => lv.status === 'Pending').length;
  const approvedLeavesCount = myLeaves.filter((lv) => lv.status === 'Approved').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center gap-3.5">
          <Avatar name={user.fullName} size="lg" />
          <div>
            <h2 className="text-base font-semibold tracking-tight text-ink">{user.fullName}</h2>
            <p className="text-xs text-muted">
              {user.designation || 'Employee'}
              {user.department ? ` · ${user.department}` : ''}
              {user.employeeCode ? ` · ${user.employeeCode}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!todayRecord && (
            <button
              type="button"
              disabled={shiftBusy}
              onClick={async () => {
                setShiftBusy(true);
                try {
                  await checkIn();
                } catch {
                  // handled on My Attendance
                } finally {
                  setShiftBusy(false);
                }
              }}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-brand px-3.5 text-sm font-medium text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
            >
              {shiftBusy ? (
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
              <span className="rounded-md border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs text-ink-secondary tabular-nums">
                In: {formatTimeDisplay(todayRecord.checkIn)}
              </span>
              <button
                type="button"
                disabled={shiftBusy}
                onClick={async () => {
                  setShiftBusy(true);
                  try {
                    await checkOut();
                  } catch {
                    // handled on My Attendance
                  } finally {
                    setShiftBusy(false);
                  }
                }}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-line-strong bg-surface px-3.5 text-sm font-medium text-ink transition hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
              >
                {shiftBusy ? (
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
            <div className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span className="font-mono tabular-nums">
                {formatTimeDisplay(todayRecord.checkIn)} – {formatTimeDisplay(todayRecord.checkOut)}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="On-Time Days" value={presentCount} icon={Clock} />
        <StatCard label="Late Days" value={lateCount} icon={Clock} />
        <StatCard label="Pending Leaves" value={pendingLeavesCount} icon={CalendarDays} />
        <StatCard label="Approved Leaves" value={approvedLeavesCount} icon={CalendarDays} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h3 className="text-sm font-semibold text-ink">Recent Attendance</h3>
            <Link to="/my-attendance" className="text-xs font-medium text-brand-accent hover:underline">
              View history
            </Link>
          </div>
          <div className="overflow-x-auto">
            {myAttendance.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No attendance records yet"
                description="Check in above to record your first workday."
              />
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Hours</th>
                    <th className="px-5 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {myAttendance.slice(0, 5).map((row) => (
                    <tr key={row._id} className="transition hover:bg-canvas/70">
                      <td className="px-5 py-3 font-mono text-xs font-medium text-ink tabular-nums">
                        {row.workDate}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted tabular-nums">
                        {formatTimeDisplay(row.checkIn)} – {formatTimeDisplay(row.checkOut)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <StatusBadge status={row.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h3 className="text-sm font-semibold text-ink">My Leave Requests</h3>
            <Link to="/my-leaves" className="text-xs font-medium text-brand-accent hover:underline">
              Apply for leave
            </Link>
          </div>
          <div className="overflow-x-auto">
            {myLeaves.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No leave requests"
                description="Submit a leave request from the My Leaves page."
              />
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-2.5">Type</th>
                    <th className="px-4 py-2.5">Dates</th>
                    <th className="px-5 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {myLeaves.slice(0, 5).map((leave) => (
                    <tr key={leave._id} className="transition hover:bg-canvas/70">
                      <td className="px-5 py-3 font-medium text-ink">{leave.leaveType}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted tabular-nums">
                        {leave.startDate} to {leave.endDate}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <StatusBadge status={leave.status} />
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

export default function DashboardPage() {
  const { user } = useAuth();
  if (user?.role === 'Employee') {
    return <EmployeeDashboard user={user} />;
  }
  return <AdminHRDashboard role={user?.role} />;
}
