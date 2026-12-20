import { useEffect, useState } from 'react';
import { Plus, KeyRound, Power, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHRData } from '../context/HRDataContext';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import Avatar from '../components/Avatar';
import LoadingSkeleton from '../components/LoadingSkeleton';
import LoadingDots from '../components/common/LoadingDots';

const ROLES = ['Admin', 'HRManager', 'Employee'];

const INPUT_CLASS =
  'mt-1.5 block h-9 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-slate-400 transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15';

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const {
    users,
    employees,
    dataLoading,
    addUser,
    updateUserRole,
    toggleUserStatus,
    resetUserPassword,
  } = useHRData();

  const [createOpen, setCreateOpen] = useState(false);
  const [resetTarget, setResetTarget] = useState(null);
  const [confirmDeactivate, setConfirmDeactivate] = useState(null);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'Employee',
    employeeId: '',
  });
  const [tempPassword, setTempPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState({ type: '', message: '' });

  useEffect(() => {
    if (!createOpen && !resetTarget) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setCreateOpen(false);
        setResetTarget(null);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [createOpen, resetTarget]);

  const unlinkedEmployees = employees.filter(
    (emp) => !emp.userId && emp.employmentStatus === 'Active'
  );

  function getLinkedEmployee(userId) {
    return employees.find((emp) => emp.userId === userId);
  }

  async function handleCreateSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await addUser(form);
      setCreateOpen(false);
      setForm({ fullName: '', email: '', password: '', role: 'Employee', employeeId: '' });
      setBanner({ type: 'success', message: 'User account created successfully.' });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleRoleChange(userId, newRole) {
    setBanner({ type: '', message: '' });
    try {
      await updateUserRole(userId, newRole);
      setBanner({ type: 'success', message: 'User role updated.' });
    } catch (err) {
      setBanner({ type: 'error', message: err.message });
    }
  }

  async function handleToggleStatus(targetUser) {
    setBanner({ type: '', message: '' });
    if (targetUser.isActive) {
      setConfirmDeactivate(targetUser);
      return;
    }
    try {
      await toggleUserStatus(targetUser._id);
      setBanner({ type: 'success', message: `${targetUser.fullName} has been reactivated.` });
    } catch (err) {
      setBanner({ type: 'error', message: err.message });
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await resetUserPassword(resetTarget._id, tempPassword);
      setBanner({
        type: 'success',
        message: `Temporary password updated for ${resetTarget.fullName}.`,
      });
      setResetTarget(null);
      setTempPassword('');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (dataLoading && users.length === 0) {
    return <LoadingSkeleton rows={4} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-ink">Users & Roles</h2>
          <p className="mt-0.5 text-sm text-muted">
            Manage login accounts, role assignments and temporary passwords.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError('');
            setCreateOpen(true);
          }}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-brand px-3.5 text-sm font-medium text-white transition hover:bg-brand-hover cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Create Account
        </button>
      </div>

      {banner.message && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            banner.type === 'error'
              ? 'border-red-200 bg-red-50 text-danger'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{banner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner({ type: '', message: '' })}
            className="rounded-md p-0.5 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3">Account</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Linked Employee</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((acc) => {
                const linked = getLinkedEmployee(acc._id);
                const isSelf = acc._id === currentUser?._id;
                return (
                  <tr key={acc._id} className="transition hover:bg-canvas/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={acc.fullName} size="sm" />
                        <div>
                          <p className="font-medium text-ink">
                            {acc.fullName}{' '}
                            {isSelf && (
                              <span className="ml-1 rounded-md bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-muted">{acc.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={acc.role}
                        disabled={isSelf}
                        aria-label={`Role for ${acc.fullName}`}
                        onChange={(e) => handleRoleChange(acc._id, e.target.value)}
                        className="h-8 rounded-lg border border-line bg-canvas px-2.5 text-xs font-medium text-ink disabled:opacity-60 focus:border-brand-accent focus:bg-surface focus:outline-none"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r === 'HRManager' ? 'HR Manager' : r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted">
                      {linked ? (
                        <span className="rounded-md bg-subtle px-2 py-1 font-mono text-ink-secondary">
                          {linked.employeeCode} · {linked.firstName} {linked.lastName}
                        </span>
                      ) : (
                        'Not linked'
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={acc.isActive ? 'Active' : 'Inactive'} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setFormError('');
                            setTempPassword('');
                            setResetTarget(acc);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-line-strong hover:bg-subtle hover:text-ink cursor-pointer"
                        >
                          <KeyRound className="h-3.5 w-3.5 text-muted" />
                          Reset Password
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleToggleStatus(acc)}
                          className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-muted transition hover:border-line-strong hover:bg-subtle hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                        >
                          <Power className="h-3.5 w-3.5" />
                          {acc.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="animate-modal w-full max-w-md rounded-lg border border-line bg-surface p-6 shadow-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line pb-3.5">
              <h3 className="text-base font-semibold text-ink">Create User Account</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1 text-muted hover:bg-subtle hover:text-ink cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-danger">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  Full Name <span className="text-danger">*</span>
                </label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  Work Email <span className="text-danger">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="name@company.com"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  Temporary Password <span className="text-danger">*</span>
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Minimum 8 characters"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                    className={INPUT_CLASS}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r === 'HRManager' ? 'HR Manager' : r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Link Employee
                  </label>
                  <select
                    value={form.employeeId}
                    onChange={(e) => setForm((p) => ({ ...p, employeeId: e.target.value }))}
                    className={INPUT_CLASS}
                  >
                    <option value="">None</option>
                    {unlinkedEmployees.map((emp) => (
                      <option key={emp._id} value={emp._id}>
                        {emp.employeeCode} · {emp.firstName} {emp.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink-secondary hover:bg-subtle cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-9 items-center justify-center rounded-md bg-brand px-4 text-sm font-medium text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
                >
                  {saving ? (
                    <LoadingDots size="button" tone="light" label="Creating account..." />
                  ) : (
                    'Create Account'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setResetTarget(null)}
        >
          <div
            className="animate-modal w-full max-w-md rounded-lg border border-line bg-surface p-6 shadow-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line pb-3.5">
              <h3 className="text-base font-semibold text-ink">Reset Temporary Password</h3>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded-lg p-1 text-muted hover:bg-subtle hover:text-ink cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-danger">
                {formError}
              </div>
            )}

            <form onSubmit={handleResetPassword} className="mt-4 space-y-4">
              <p className="text-sm text-muted">
                Set a new temporary password for{' '}
                <strong className="text-ink">{resetTarget.fullName}</strong> ({resetTarget.email}).
              </p>
              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  New Temporary Password <span className="text-danger">*</span>
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={tempPassword}
                  onChange={(e) => setTempPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="flex justify-end gap-2.5 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink-secondary hover:bg-subtle cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-9 items-center justify-center rounded-md bg-brand px-4 text-sm font-medium text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
                >
                  {saving ? (
                    <LoadingDots size="button" tone="light" label="Updating password..." />
                  ) : (
                    'Update Password'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeactivate)}
        title="Deactivate User Account"
        message={`Deactivate login access for ${confirmDeactivate?.fullName} (${confirmDeactivate?.email})? They will no longer be able to sign in.`}
        confirmLabel="Deactivate"
        variant="danger"
        onConfirm={async () => {
          try {
            await toggleUserStatus(confirmDeactivate._id);
            setBanner({
              type: 'success',
              message: `${confirmDeactivate.fullName} has been deactivated.`,
            });
          } catch (err) {
            setBanner({ type: 'error', message: err.message });
          } finally {
            setConfirmDeactivate(null);
          }
        }}
        onCancel={() => setConfirmDeactivate(null)}
      />
    </div>
  );
}
