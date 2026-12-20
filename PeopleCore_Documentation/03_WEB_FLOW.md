# PeopleCore – Web Flow

## 1. Main navigation

```text
Login
  |
  v
Role check
  |
  +--> Admin / HR Manager
  |       |
  |       +--> Dashboard
  |       +--> Employees --> Employee list --> Add / View / Edit
  |       +--> Departments --> Department list --> Add / Edit
  |       +--> Attendance --> Organization records --> Filters
  |       +--> Leave Requests --> Review --> Approve / Reject
  |       +--> Reports --> Attendance / Leave summaries
  |       +--> Users (Admin only) --> Create / Role / Reset Password
  |       +--> Profile / Logout
  |
  +--> Employee
          |
          +--> My Dashboard
          +--> My Profile
          +--> My Attendance --> Check in / Check out / History
          +--> My Leaves --> Apply / View status
          +--> Logout
```

## 2. Authentication flow

```text
User opens application
       |
       v
Is a valid session available?
    | Yes              | No
    v                  v
GET /auth/me         Login page
    |                  |
    v                  v
Load user + role     Submit email/password
    |                  |
    v                  v
Role-based home     API validates credentials
                       |
                  +----+----+
                  |         |
                Valid     Invalid
                  |         |
                  v         v
          Set HTTP-only   Show safe error
          session cookie
                  |
                  v
          Open role dashboard
```

## 3. Employee management flow

1. Admin or HR Manager opens **Employees**.
2. The page loads a paginated employee list.
3. User selects **Add Employee** and enters required details.
4. Frontend validates the form and sends the request to the API.
5. Backend validates unique employee code and work email, then saves the employee.
6. The list refreshes and displays a success message.
7. For an existing employee, Admin/HR can view or edit details and deactivate the record.

## 4. Attendance flow

```text
Employee opens My Attendance
       |
       v
Check today's attendance record
       |
       +--> No record --> Check In --> Save check-in time
       |
       +--> Checked in, no check-out --> Check Out --> Save check-out time
       |
       +--> Already checked out --> Show today's completed record
```

Admin/HR opens **Attendance** to view organization records and filter by employee or date. Employees only see their own attendance history.

## 5. Leave request flow

```text
Employee opens My Leaves
       |
       v
Submit leave type, dates and reason
       |
       v
Backend validates dates and overlapping requests
       |
       v
Create request with Pending status
       |
       v
HR/Admin opens Leave Requests
       |
       v
Review request
       |
   +---+---+
   |       |
Approve  Reject
   |       |
   +---+---+
       |
       v
Save reviewer, decision and timestamp
       |
       v
Employee sees updated status
```

## 6. Route map

| Route | Access | Purpose |
|---|---|---|
| `/login` | Public | User login |
| `/dashboard` | All signed-in users | Role-specific dashboard |
| `/employees` | Admin, HR Manager | Employee directory |
| `/employees/new` | Admin, HR Manager | Add employee |
| `/employees/:id` | Admin, HR Manager; employee may view own profile | Employee details |
| `/departments` | Admin, HR Manager | Department management |
| `/attendance` | Admin, HR Manager | Organization attendance |
| `/my-attendance` | Employee | Own attendance and history |
| `/leaves` | Admin, HR Manager | Review leave requests |
| `/my-leaves` | Employee | Submit and view own requests |
| `/reports` | Admin, HR Manager | Basic reports |
| `/users` | Admin | User accounts, roles and password reset |
| `/profile` | All signed-in users | Own profile |

A frontend route guard improves navigation but does not replace backend authorization.
