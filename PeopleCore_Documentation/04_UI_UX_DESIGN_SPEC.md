# PeopleCore – UI/UX Design Specification

## 1. Design direction

Create a clean, professional HR dashboard. The interface should feel like a practical business application rather than a marketing website. Use a light background, restrained blue/indigo accents, readable typography and clear status colors.

## 2. Layout

### Desktop layout
- Fixed or collapsible left sidebar, approximately 240–260 px wide.
- Top bar with page title, breadcrumb if useful, user menu and logout.
- Main content area with consistent spacing.
- Dashboard cards at the top, followed by tables or charts.

### Responsive layout
- On tablet/mobile, collapse the sidebar into a drawer or menu button.
- Tables should scroll horizontally or switch to compact cards.
- Forms should use one column on narrow screens.
- Keep primary actions visible and usable on touch screens.

## 3. Navigation structure

**Admin / HR Manager sidebar:** Dashboard, Employees, Departments, Attendance, Leave Requests, Reports, My Profile.

**Employee sidebar:** My Dashboard, My Profile, My Attendance, My Leaves.

Hide menu items that the signed-in role cannot use. Also enforce the same permissions on the API.

## 4. Suggested design tokens

| Token | Suggested value | Usage |
|---|---|---|
| Primary | `#3157D5` | Main buttons, active navigation |
| Primary dark | `#2444B3` | Hover/pressed state |
| Page background | `#F7F8FC` | Main background |
| Surface | `#FFFFFF` | Cards, forms and tables |
| Main text | `#172033` | Headings and body text |
| Muted text | `#667085` | Hints and secondary labels |
| Border | `#E5E8EF` | Dividers and input borders |
| Success | `#16835D` | Approved / present |
| Warning | `#B7791F` | Pending / late |
| Danger | `#C53B3B` | Rejected / error |

Use the same spacing, radius and typography across all pages. Do not use color alone to communicate status; include text labels as well.

## 5. Main screens

### Login
- PeopleCore logo/name and short description.
- Work email and password fields.
- Show/hide password control.
- Login button and clear validation/error text.
- Do not include an open registration link in the semester version.

### Admin/HR dashboard
- Summary cards: Active Employees, Departments, Present Today, Pending Leaves.
- Recent leave requests table.
- Attendance summary for the selected day or month.
- Quick links to Add Employee and View Attendance.

### Employee dashboard
- Welcome message.
- Today's attendance state and Check In / Check Out action.
- Attendance summary.
- Recent leave requests and their status.

### Employees
- Page title and Add Employee action.
- Search field and department/status filters.
- Table columns: Employee Code, Name, Work Email, Department, Designation, Status, Actions.
- Pagination and empty state.
- Add/Edit form with required-field indicators and inline errors.

### Departments
- Department list with name, description, employee count and status.
- Add/Edit department form.
- Clear warning when a department is linked to active employees.

### Attendance
- Date filter and employee filter for HR/Admin.
- Table columns: Employee, Date, Check In, Check Out, Status.
- Employee view shows only their own records and daily action controls.
- Show a helpful message if no record exists for the selected date.

### Leave management
- Employee view: Apply for Leave form and My Requests list.
- HR/Admin view: Pending Requests list with employee, leave type, dates, reason and Review action.
- Approve and Reject actions require confirmation; rejection may include a reviewer comment.
- Use status chips: Pending, Approved and Rejected.

### Reports
- Simple attendance totals by date/month.
- Leave counts by status/type.
- Date filters and clear labels.
- Charts are optional; tables and summary cards are sufficient if charts take too much time.

## 6. Core reusable components

Keep the component list small; only extract a component when it is reused across pages:
- `AppLayout` (sidebar + topbar), `ProtectedRoute`, `RoleGuard`
- `StatCard`, `StatusBadge`, `ConfirmDialog`
- `EmptyState`, `LoadingState`

## 7. UX rules

- Every form must show which fields are required.
- Disable submit buttons while a request is processing to avoid duplicate submissions.
- Confirm sensitive actions such as deactivation, approval and rejection.
- Show a success or error message after every create/update/action.
- Preserve filters and current page when practical.
- Provide loading, empty and error states for every data-driven page.
- Do not display password hashes, internal tokens or unnecessary personal data.
- Use accessible labels, keyboard focus indicators and adequate text contrast.

## 8. Suggested page hierarchy

```text
AppShell
├── Sidebar
├── Topbar
└── MainContent
    ├── PageHeader
    ├── SummaryCards (where relevant)
    └── PageContent
        ├── Filters
        ├── DataTable / Form / Chart
        └── Pagination (where relevant)
```
