# PeopleCore – Proposed REST API Reference

**Base URL:** `http://localhost:5000/api` during local development.  
All protected endpoints require the authentication cookie. Use JSON request/response bodies unless noted.

## 1. Common response format

Success:

```json
{
  "success": true,
  "message": "Request completed",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Request could not be completed"
}
```

## 2. Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/login` | Public, rate-limited | Validate credentials and set cookie |
| POST | `/auth/logout` | Signed-in | Clear session cookie |
| GET | `/auth/me` | Signed-in | Return current user's safe profile and role |

Login request:

```json
{ "email": "hr@example.com", "password": "DemoPassword123" }
```

Do not return the password hash or session internals in the JSON response.

## 2.1 Users (Account management)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/users` | Admin, HR Manager | Create a login account linked to an employee (HR Manager cannot create Admin) |
| PATCH | `/users/:id/role` | Admin | Update a user's role |
| PATCH | `/users/:id/reset-password` | Admin | Set a temporary password for a user |
| PATCH | `/users/:id/status` | Admin | Activate or deactivate a user account |

Example create user body:

```json
{
  "fullName": "Ali Raza",
  "email": "ali@example.com",
  "password": "TempPassword123",
  "role": "Employee",
  "employeeId": "EMPLOYEE_OBJECT_ID"
}
```

## 3. Employees

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/employees` | Admin, HR Manager | Paginated employee list; filters/search |
| POST | `/employees` | Admin, HR Manager | Create employee |
| GET | `/employees/:id` | Admin, HR Manager; Employee only if own | Employee detail |
| PATCH | `/employees/:id` | Admin, HR Manager | Update employee |
| PATCH | `/employees/:id/status` | Admin | Activate or deactivate employee and linked account |

Suggested query parameters: `page`, `limit`, `search`, `departmentId`, `employmentStatus`.

Example create body:

```json
{
  "employeeCode": "PC-002",
  "firstName": "Ali",
  "lastName": "Raza",
  "workEmail": "ali@example.com",
  "designation": "Support Officer",
  "departmentId": "DEPARTMENT_OBJECT_ID",
  "joiningDate": "2026-02-01"
}
```

## 4. Departments

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/departments` | Admin, HR Manager | List departments |
| POST | `/departments` | Admin, HR Manager | Create department |
| GET | `/departments/:id` | Admin, HR Manager | Department detail and employee count |
| PATCH | `/departments/:id` | Admin, HR Manager | Update department |
| PATCH | `/departments/:id/status` | Admin | Deactivate if no active employees remain |

Example create department body:

```json
{
  "name": "Engineering",
  "description": "Software development team"
}
```

## 5. Attendance

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/attendance/check-in` | Employee | Create today's attendance check-in |
| POST | `/attendance/check-out` | Employee | Add check-out to today's record |
| GET | `/attendance/me` | Employee | Own attendance history |
| GET | `/attendance` | Admin, HR Manager | Organization attendance list and filters |

Suggested query parameters: `page`, `limit`, `employeeId`, `from`, `to`, `status`.

The server should determine the employee ID from the authenticated user. Do not accept an arbitrary `employeeId` from an Employee request for check-in/check-out or own-history endpoints.

## 6. Leaves

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/leaves` | Employee | Submit leave request |
| GET | `/leaves/me` | Employee | Own leave requests |
| GET | `/leaves` | Admin, HR Manager | Organization leave requests; filters |
| PATCH | `/leaves/:id/review` | Admin, HR Manager | Approve or reject a pending request |

Create request body:

```json
{
  "leaveType": "Casual",
  "startDate": "2026-03-10",
  "endDate": "2026-03-11",
  "reason": "Personal work"
}
```

Review body:

```json
{
  "decision": "Approved",
  "reviewerComment": "Approved"
}
```

The backend must derive `employeeId` and `reviewedBy` from the authenticated user rather than trusting client-provided IDs.

## 7. Dashboard and reports

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/dashboard/admin` | Admin, HR Manager | Employee, department, attendance and pending leave counts |
| GET | `/dashboard/employee` | Employee | Own attendance and leave summary |
| GET | `/reports/summary` | Admin, HR Manager | Attendance and leave summary by date range |
| GET | `/settings` | All signed-in | Read organization name, cutoff time, and timezone |
| PATCH | `/settings` | Admin | Update organization settings and late cutoff time |

## 8. API implementation notes

- Validate ObjectIds, query parameters and request bodies.
- Return `401` when there is no valid session and `403` when the role is not allowed.
- Return `409` for duplicate employee codes/emails or conflicting attendance/leave records.
- Use pagination for list responses.
- Shape response objects explicitly; never send Mongoose documents containing private fields directly.
- This API list is the agreed proposal. If an endpoint changes during development, update this file and notify all team members.
