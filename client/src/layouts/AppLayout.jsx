import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  Clock,
  CalendarDays,
  BarChart3,
  ShieldCheck,
  SlidersHorizontal,
  UserCircle,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHRData } from '../context/HRDataContext';
import Avatar from '../components/Avatar';
import BrandLogo from '../components/BrandLogo';

const ADMIN_HR_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/reports', label: 'Reports', icon: BarChart3 },
    ],
  },
  {
    label: 'Directory',
    items: [
      { to: '/employees', label: 'Employees', icon: Users },
      { to: '/departments', label: 'Departments', icon: Building2 },
    ],
  },
  {
    label: 'Time & Leave',
    items: [
      { to: '/attendance', label: 'Attendance', icon: Clock },
      { to: '/leaves', label: 'Leave Requests', icon: CalendarDays, showPendingBadge: true },
    ],
  },
  {
    label: 'Administration',
    items: [
      { to: '/users', label: 'Users & Roles', icon: ShieldCheck, adminOnly: true },
      { to: '/settings', label: 'Settings', icon: SlidersHorizontal, adminOnly: true },
      { to: '/profile', label: 'My Profile', icon: UserCircle },
    ],
  },
];

const EMPLOYEE_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/my-attendance', label: 'My Attendance', icon: Clock },
      { to: '/my-leaves', label: 'My Leaves', icon: CalendarDays },
    ],
  },
  {
    label: 'Account',
    items: [{ to: '/profile', label: 'My Profile', icon: UserCircle }],
  },
];

const PAGE_META = {
  '/dashboard': { section: 'Overview', title: 'Dashboard' },
  '/employees': { section: 'Directory', title: 'Employees' },
  '/departments': { section: 'Directory', title: 'Departments' },
  '/attendance': { section: 'Time & Leave', title: 'Attendance' },
  '/my-attendance': { section: 'Workspace', title: 'My Attendance' },
  '/leaves': { section: 'Time & Leave', title: 'Leave Requests' },
  '/my-leaves': { section: 'Workspace', title: 'My Leaves' },
  '/reports': { section: 'Overview', title: 'Reports' },
  '/users': { section: 'Administration', title: 'Users & Roles' },
  '/settings': { section: 'Administration', title: 'Settings' },
  '/profile': { section: 'Account', title: 'My Profile' },
};

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { leaves, settings } = useHRData();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const isEmployee = user?.role === 'Employee';
  const roleLabel = user?.role === 'HRManager' ? 'HR Manager' : user?.role;
  const pendingLeavesCount = leaves.filter((lv) => lv.status === 'Pending').length;

  const navGroups = isEmployee
    ? EMPLOYEE_GROUPS
    : ADMIN_HR_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => !item.adminOnly || user?.role === 'Admin'),
      })).filter((group) => group.items.length > 0);

  const meta = PAGE_META[location.pathname] || { section: 'System One', title: 'Workspace' };
  const formattedToday = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  async function handleLogout() {
    setMenuOpen(false);
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* System One Navy Navigation Rail */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-rail-line bg-rail text-slate-200 transition-all duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'w-[68px]' : 'w-60'}`}
      >
        <div className="flex h-14 items-center justify-between border-b border-rail-line px-4">
          <Link to="/dashboard" className="min-w-0 overflow-hidden">
            <BrandLogo variant="dark" iconOnly={collapsed} size="sm" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1 text-slate-400 hover:bg-rail-hover hover:text-white lg:hidden cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="hidden rounded-md p-1 text-slate-400 transition hover:bg-rail-hover hover:text-white lg:inline-flex cursor-pointer"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4" aria-label="Main navigation">
          {collapsed && (
            <div className="flex justify-center pb-1">
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                className="hidden rounded-md p-1.5 text-slate-400 transition hover:bg-rail-hover hover:text-white lg:inline-flex cursor-pointer"
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            </div>
          )}

          {navGroups.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400/80">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map(({ to, label, icon: Icon, showPendingBadge }) => (
                  <NavLink
                    key={to}
                    to={to}
                    title={collapsed ? label : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition ${
                        collapsed ? 'justify-center' : ''
                      } ${
                        isActive
                          ? 'bg-rail-active text-white'
                          : 'text-slate-300 hover:bg-rail-hover hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && !collapsed && (
                          <span
                            className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r bg-[#8FB4F4]"
                            aria-hidden="true"
                          />
                        )}
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-[#93B8F8]' : 'text-slate-400 group-hover:text-slate-200'
                          }`}
                        />
                        {!collapsed && <span className="flex-1 truncate">{label}</span>}
                        {!collapsed && showPendingBadge && pendingLeavesCount > 0 && (
                          <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-200 tabular-nums">
                            {pendingLeavesCount}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-rail-line p-3">
          {collapsed ? (
            <div className="flex flex-col items-center gap-2">
              <Avatar name={user?.fullName} size="sm" />
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="rounded-md p-1.5 text-slate-400 transition hover:bg-rail-hover hover:text-white cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 rounded-md bg-rail-hover/60 px-2.5 py-2">
              <Avatar name={user?.fullName} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-white">{user?.fullName}</p>
                <p className="truncate text-[11px] text-slate-400">{roleLabel}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="rounded p-1.5 text-slate-400 transition hover:bg-rail-active hover:text-white cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Workspace Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-surface px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5 text-muted transition hover:bg-subtle hover:text-ink lg:hidden cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
              <span className="hidden text-xs text-muted sm:inline">{meta.section}</span>
              <ChevronRight className="hidden h-3.5 w-3.5 text-muted/60 sm:inline" />
              <h1 className="truncate text-sm font-semibold tracking-tight text-ink">
                {meta.title}
              </h1>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {settings?.organizationName && (
              <span className="hidden rounded-md border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-ink-secondary md:inline-block">
                {settings.organizationName}
              </span>
            )}
            <span className="hidden text-xs text-muted sm:inline-block">{formattedToday}</span>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-md border border-line bg-surface px-2 py-1 text-left transition hover:border-line-strong hover:bg-canvas cursor-pointer"
              >
                <Avatar name={user?.fullName} size="sm" />
                <div className="hidden leading-tight sm:block">
                  <p className="text-xs font-medium text-ink">{user?.fullName}</p>
                  <p className="text-[10px] text-muted">{roleLabel}</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-muted" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="animate-modal absolute right-0 mt-1.5 w-56 rounded-lg border border-line bg-surface p-1 shadow-dropdown"
                >
                  <div className="border-b border-line px-3 py-2">
                    <p className="truncate text-xs font-semibold text-ink">{user?.fullName}</p>
                    <p className="truncate text-[11px] text-muted">{user?.email}</p>
                  </div>
                  <div className="py-1">
                    <Link
                      to="/profile"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:bg-subtle hover:text-ink"
                    >
                      <UserCircle className="h-3.5 w-3.5 text-muted" />
                      My Profile
                    </Link>
                  </div>
                  <div className="border-t border-line pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-danger transition hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
