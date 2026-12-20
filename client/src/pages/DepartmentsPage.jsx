import { useEffect, useState } from 'react';
import { Plus, Pencil, Power, AlertCircle, X, Building2, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHRData } from '../context/HRDataContext';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import LoadingDots from '../components/common/LoadingDots';

export default function DepartmentsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const {
    departments,
    employees,
    dataLoading,
    addDepartment,
    updateDepartment,
    toggleDepartmentStatus,
  } = useHRData();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [bannerError, setBannerError] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);

  useEffect(() => {
    if (!modalOpen) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') setModalOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  function openAddModal() {
    setEditing(null);
    setName('');
    setDescription('');
    setFormError('');
    setModalOpen(true);
  }

  function openEditModal(dept) {
    setEditing(dept);
    setName(dept.name);
    setDescription(dept.description || '');
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editing) {
        await updateDepartment(editing._id, { name, description });
      } else {
        await addDepartment({ name, description });
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(dept) {
    setBannerError('');
    if (dept.isActive) {
      setConfirmTarget(dept);
      return;
    }
    try {
      await toggleDepartmentStatus(dept._id);
    } catch (err) {
      setBannerError(err.message);
    }
  }

  async function confirmDeactivate() {
    if (!confirmTarget) return;
    try {
      await toggleDepartmentStatus(confirmTarget._id);
    } catch (err) {
      setBannerError(err.message);
    } finally {
      setConfirmTarget(null);
    }
  }

  function getActiveEmployeeCount(deptId) {
    return employees.filter((e) => e.departmentId === deptId && e.employmentStatus === 'Active')
      .length;
  }

  if (dataLoading && departments.length === 0) {
    return <LoadingSkeleton rows={4} />;
  }

  const activeDeptCount = departments.filter((d) => d.isActive).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-ink">Departments</h2>
          <p className="mt-0.5 text-sm text-muted">
            Manage departments and view active staff assigned to each team.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-brand px-3.5 text-sm font-medium text-white transition hover:bg-brand-hover cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Department
        </button>
      </div>

      {bannerError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{bannerError}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerError('')}
            className="rounded-md p-0.5 text-red-700 hover:bg-red-100 cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
        <div className="overflow-x-auto">
          {departments.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No departments created"
              description="Create your first department before assigning employees."
            />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Active Headcount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {departments.map((dept) => {
                  const count = getActiveEmployeeCount(dept._id);
                  return (
                    <tr key={dept._id} className="transition hover:bg-canvas/70">
                      <td className="px-5 py-3.5 font-medium text-ink">{dept.name}</td>
                      <td className="px-4 py-3.5 text-sm text-muted">
                        {dept.description || '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-subtle px-2.5 py-1 font-mono text-xs font-medium text-ink-secondary tabular-nums">
                          <Users className="h-3.5 w-3.5 text-muted" />
                          {count}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={dept.isActive ? 'Active' : 'Inactive'} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(dept)}
                            className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-line-strong hover:bg-subtle hover:text-ink cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5 text-muted" />
                            Edit
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(dept)}
                              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-muted transition hover:border-line-strong hover:bg-subtle hover:text-ink cursor-pointer"
                            >
                              <Power className="h-3.5 w-3.5" />
                              {dept.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Deactivate Department"
        message={`Are you sure you want to deactivate "${confirmTarget?.name}"?`}
        confirmLabel="Deactivate"
        variant="danger"
        onConfirm={confirmDeactivate}
        onCancel={() => setConfirmTarget(null)}
      />

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="animate-modal w-full max-w-md rounded-lg border border-line bg-surface p-6 shadow-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line pb-3.5">
              <h3 className="text-base font-semibold text-ink">
                {editing ? 'Edit Department' : 'Add Department'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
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

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  Department Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Quality Assurance"
                  className="mt-1.5 block h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink placeholder:text-slate-400 transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  Description
                </label>
                <textarea
                  rows={3}
                  maxLength={200}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short summary of department responsibilities"
                  className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-slate-400 transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15"
                />
              </div>

              <div className="flex justify-end gap-2.5 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink-secondary transition hover:bg-subtle cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-9 items-center justify-center rounded-md bg-brand px-4 text-sm font-medium text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
                >
                  {saving ? (
                    <LoadingDots
                      size="button"
                      tone="light"
                      label={editing ? 'Updating department...' : 'Saving department...'}
                    />
                  ) : editing ? (
                    'Update Department'
                  ) : (
                    'Add Department'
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
