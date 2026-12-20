import { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Pencil, Power, X, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHRData } from '../context/HRDataContext';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import LoadingDots from '../components/common/LoadingDots';

const PAGE_SIZE = 6;

const EMPTY_FORM = {
  employeeCode: '',
  firstName: '',
  lastName: '',
  workEmail: '',
  phone: '',
  designation: '',
  departmentId: '',
  joiningDate: '',
};

const INPUT_CLASS =
  'mt-1.5 block h-9 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-slate-400 transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15';

export default function EmployeesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const { employees, departments, dataLoading, addEmployee, updateEmployee, toggleEmployeeStatus } =
    useHRData();

  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  useEffect(() => {
    if (!modalOpen) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') setModalOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const selectableDepartments = departments.filter(
    (d) => d.isActive || (editing && d._id === editing.departmentId)
  );

  function getDepartmentName(deptId) {
    return departments.find((d) => d._id === deptId)?.name || 'Unassigned';
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((emp) => {
      const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
      const matchesSearch =
        !q ||
        fullName.includes(q) ||
        emp.employeeCode.toLowerCase().includes(q) ||
        emp.workEmail.toLowerCase().includes(q);
      const matchesDept = !departmentFilter || emp.departmentId === departmentFilter;
      const matchesStatus = !statusFilter || emp.employmentStatus === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, search, departmentFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(startIndex, startIndex + PAGE_SIZE);
  const hasFilters = Boolean(search || departmentFilter || statusFilter);

  function openAddModal() {
    setEditing(null);
    const firstActive = departments.find((d) => d.isActive);
    setForm({ ...EMPTY_FORM, departmentId: firstActive?._id || '' });
    setFormError('');
    setModalOpen(true);
  }

  function openEditModal(emp) {
    setEditing(emp);
    setForm({
      employeeCode: emp.employeeCode,
      firstName: emp.firstName,
      lastName: emp.lastName,
      workEmail: emp.workEmail,
      phone: emp.phone || '',
      designation: emp.designation,
      departmentId: emp.departmentId,
      joiningDate: emp.joiningDate,
    });
    setFormError('');
    setModalOpen(true);
  }

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editing) {
        await updateEmployee(editing._id, form);
      } else {
        await addEmployee(form);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (dataLoading && employees.length === 0) {
    return <LoadingSkeleton rows={5} />;
  }

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-ink">Employees</h2>
          <p className="mt-0.5 text-sm text-muted">
            Manage employee information and department assignments.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-brand px-3.5 text-sm font-medium text-white transition hover:bg-brand-hover cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Employee
        </button>
      </div>

      {/* Filter Bar */}
      <div className="grid gap-3 rounded-lg border border-line bg-surface p-3.5 shadow-card sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2 lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, code or email…"
            className="h-9 w-full rounded-md border border-line bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-slate-400 transition focus:border-brand-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-accent/15"
          />
        </div>

        <select
          value={departmentFilter}
          onChange={(e) => {
            setDepartmentFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by department"
          className="h-9 rounded-md border border-line bg-canvas px-3 text-sm text-ink transition focus:border-brand-accent focus:bg-surface focus:outline-none"
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="h-9 flex-1 rounded-md border border-line bg-canvas px-3 text-sm text-ink transition focus:border-brand-accent focus:bg-surface focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDepartmentFilter('');
                setStatusFilter('');
                setPage(1);
              }}
              className="h-9 rounded-md border border-line bg-surface px-3 text-xs font-medium text-muted transition hover:bg-subtle hover:text-ink cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
        <div className="overflow-x-auto">
          {paginated.length === 0 ? (
            <EmptyState
              icon={Users}
              title={employees.length === 0 ? 'No employees yet' : 'No matching employees'}
              description={
                employees.length === 0
                  ? 'Add your first employee to get started.'
                  : 'Try adjusting your search or filter selections.'
              }
            />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Designation</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {paginated.map((emp) => {
                  const fullName = `${emp.firstName} ${emp.lastName}`;
                  return (
                    <tr key={emp._id} className="transition hover:bg-canvas/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={fullName} size="md" />
                          <div>
                            <p className="font-medium text-ink">{fullName}</p>
                            <p className="text-xs text-muted">{emp.workEmail}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-medium text-ink-secondary tabular-nums">
                        {emp.employeeCode}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-md bg-subtle px-2 py-0.5 text-xs font-medium text-ink-secondary">
                          {getDepartmentName(emp.departmentId)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-ink-secondary">{emp.designation}</td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={emp.employmentStatus} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(emp)}
                            className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-line-strong hover:bg-subtle hover:text-ink cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5 text-muted" />
                            Edit
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() =>
                                emp.employmentStatus === 'Active'
                                  ? setConfirmTarget(emp)
                                  : toggleEmployeeStatus(emp._id)
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-muted transition hover:border-line-strong hover:bg-subtle hover:text-ink cursor-pointer"
                            >
                              <Power className="h-3.5 w-3.5" />
                              {emp.employmentStatus === 'Active' ? 'Deactivate' : 'Activate'}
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

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-canvas/60 px-5 py-3 text-xs text-muted">
            <span className="tabular-nums">
              Showing <strong className="text-ink">{startIndex + 1}</strong>–
              <strong className="text-ink">
                {Math.min(startIndex + PAGE_SIZE, filtered.length)}
              </strong>{' '}
              of <strong className="text-ink">{filtered.length}</strong> employees
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 font-medium text-ink-secondary transition hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <span className="px-2 font-mono text-xs tabular-nums">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 font-medium text-ink-secondary transition hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Deactivate Employee"
        message={`Deactivate ${confirmTarget?.firstName} ${confirmTarget?.lastName} (${confirmTarget?.employeeCode})? Their attendance and leave history will be preserved, and any linked login account will be disabled.`}
        confirmLabel="Deactivate"
        variant="danger"
        onConfirm={async () => {
          await toggleEmployeeStatus(confirmTarget._id);
          setConfirmTarget(null);
        }}
        onCancel={() => setConfirmTarget(null)}
      />

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="animate-modal max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-line bg-surface p-6 shadow-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line pb-3.5">
              <div>
                <h3 className="text-base font-semibold text-ink">
                  {editing ? 'Edit Employee' : 'Add Employee'}
                </h3>
                <p className="text-xs text-muted">
                  Fields marked with <span className="text-danger">*</span> are required.
                </p>
              </div>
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
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Employee Code <span className="text-danger">*</span>
                  </label>
                  <input
                    name="employeeCode"
                    required
                    value={form.employeeCode}
                    onChange={handleChange}
                    placeholder="EMP-007"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Joining Date <span className="text-danger">*</span>
                  </label>
                  <input
                    name="joiningDate"
                    type="date"
                    required
                    value={form.joiningDate}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    First Name <span className="text-danger">*</span>
                  </label>
                  <input
                    name="firstName"
                    required
                    value={form.firstName}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Last Name <span className="text-danger">*</span>
                  </label>
                  <input
                    name="lastName"
                    required
                    value={form.lastName}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Work Email <span className="text-danger">*</span>
                  </label>
                  <input
                    name="workEmail"
                    type="email"
                    required
                    value={form.workEmail}
                    onChange={handleChange}
                    placeholder="name@company.com"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">Phone</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="0300-1234567"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Department <span className="text-danger">*</span>
                  </label>
                  <select
                    name="departmentId"
                    required
                    value={form.departmentId}
                    onChange={handleChange}
                    className={INPUT_CLASS}
                  >
                    <option value="">Select department</option>
                    {selectableDepartments.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Designation <span className="text-danger">*</span>
                  </label>
                  <input
                    name="designation"
                    required
                    value={form.designation}
                    onChange={handleChange}
                    placeholder="Software Engineer"
                    className={INPUT_CLASS}
                  />
                </div>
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
                      label={editing ? 'Updating employee...' : 'Saving employee...'}
                    />
                  ) : editing ? (
                    'Update Employee'
                  ) : (
                    'Add Employee'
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
