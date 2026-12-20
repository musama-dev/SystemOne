import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHRData } from '../context/HRDataContext';
import StatusBadge from '../components/StatusBadge';
import Avatar from '../components/Avatar';

const ROLE_PERMISSIONS = {
  Admin: [
    'Full access to Admin Control Center, System Settings, and Workforce Reports',
    'Create, update, and deactivate employees and departments',
    'View organization-wide attendance and review leave requests',
    'Provision user accounts, assign roles, and reset temporary passwords',
  ],
  HRManager: [
    'Access HR Operations Overview and Workforce Reports',
    'Add and edit employee profiles and department information',
    'View organization-wide attendance and approve/reject leave requests',
    'Cannot access Users & Roles, System Settings, or deactivate staff/departments',
  ],
  Employee: [
    'View own profile and personal dashboard',
    'Daily check-in / check-out and view personal attendance history',
    'Submit leave requests and track approval status',
    'Cannot access other employees’ private records',
  ],
};

export default function ProfilePage() {
  const { user } = useAuth();
  const { employees, departments } = useHRData();

  const linkedEmployee = employees.find(
    (emp) => emp._id === user?.employeeId || emp.userId === user?._id
  );
  const departmentName = linkedEmployee
    ? departments.find((d) => d._id === linkedEmployee.departmentId)?.name || '—'
    : '—';

  const roleLabel = user?.role === 'HRManager' ? 'HR Manager' : user?.role;
  const permissions = ROLE_PERMISSIONS[user?.role] || [];

  return (
    <div className="space-y-6">
      {/* Profile Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center gap-4">
          <Avatar name={user?.fullName} size="lg" />
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-ink">{user?.fullName}</h2>
            <p className="text-sm text-muted">{user?.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg border border-line bg-canvas px-3 py-1 text-xs font-semibold text-ink-secondary">
            {roleLabel}
          </span>
          <StatusBadge status="Active" />
        </div>
      </div>

      <div className={`grid gap-6 ${linkedEmployee ? 'lg:grid-cols-2' : ''}`}>
        {/* Account Details */}
        <section className="rounded-lg border border-line bg-surface p-5 shadow-card">
          <div className="border-b border-line pb-3">
            <h3 className="text-sm font-semibold text-ink">Account Details</h3>
          </div>

          <dl className="mt-4 divide-y divide-line text-sm">
            <div className="flex items-center justify-between py-3">
              <dt className="text-muted">Full Name</dt>
              <dd className="font-medium text-ink">{user?.fullName}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-muted">Work Email</dt>
              <dd className="font-mono text-xs text-ink">{user?.email}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-muted">Assigned Role</dt>
              <dd className="font-medium text-ink">{roleLabel}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-muted">Session Status</dt>
              <dd>
                <StatusBadge status="Active" />
              </dd>
            </div>
          </dl>
        </section>

        {/* Linked Employee Profile */}
        {linkedEmployee && (
          <section className="rounded-lg border border-line bg-surface p-5 shadow-card">
            <div className="border-b border-line pb-3">
              <h3 className="text-sm font-semibold text-ink">Employee Record</h3>
            </div>

            <dl className="mt-4 divide-y divide-line text-sm">
              <div className="flex items-center justify-between py-3">
                <dt className="text-muted">Employee Code</dt>
                <dd className="font-mono text-xs font-semibold text-ink tabular-nums">
                  {linkedEmployee.employeeCode}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-muted">Department</dt>
                <dd className="font-medium text-ink">{departmentName}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-muted">Designation</dt>
                <dd className="font-medium text-ink">{linkedEmployee.designation}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-muted">Phone</dt>
                <dd className="font-mono text-xs text-ink tabular-nums">
                  {linkedEmployee.phone || '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-muted">Joining Date</dt>
                <dd className="font-mono text-xs text-ink tabular-nums">
                  {linkedEmployee.joiningDate}
                </dd>
              </div>
            </dl>
          </section>
        )}
      </div>

      {/* Role Permissions */}
      <section className="rounded-lg border border-line bg-surface p-5 shadow-card">
        <div className="border-b border-line pb-3">
          <h3 className="text-sm font-semibold text-ink">Permissions ({roleLabel})</h3>
          <p className="mt-0.5 text-xs text-muted">Enforced on the server for your role</p>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {permissions.map((perm) => (
            <li
              key={perm}
              className="flex items-start gap-2.5 rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-xs leading-relaxed text-ink-secondary"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{perm}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
