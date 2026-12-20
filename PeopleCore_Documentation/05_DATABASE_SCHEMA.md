# PeopleCore – MongoDB Database Schema

## 1. Database overview

Database name: `peoplecore`

Use five main collections for the agreed semester scope:

1. `users`
2. `employees`
3. `departments`
4. `attendances`
5. `leaves`

Use MongoDB ObjectId references between related records. Dashboard reports should be calculated from these collections using queries/aggregation; a separate dashboard collection is not needed.

## 2. Relationships

```text
User 0..1 -------- 1 Employee
                       |
                       | many
                       +-------- Attendance
                       |
                       +-------- Leave
                       |
                       +-------- Department (many employees to one department)

Department 1 -------- many Employees
User (reviewer) 1 --- many Leave decisions
```

A `User` account stores login credentials and role. An `Employee` record stores the staff profile. Link them in one direction using `employees.userId` referencing `users._id` so the relationship stays in sync.

## 3. Collection: users

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | MongoDB primary key |
| `fullName` | String | Required, trimmed |
| `email` | String | Required, lowercase, unique |
| `passwordHash` | String | Required; never store plain password |
| `role` | String | `Admin`, `HRManager`, `Employee` |
| `isActive` | Boolean | Default `true` |
| `lastLoginAt` | Date | Optional |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

Indexes: unique index on normalized `email`; index on `role` and `isActive`.

## 4. Collection: employees

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Optional/required when login is enabled; reference to User; unique when present |
| `employeeCode` | String | Required, unique |
| `firstName` | String | Required |
| `lastName` | String | Required |
| `workEmail` | String | Required, lowercase, unique |
| `phone` | String | Optional; validate format |
| `designation` | String | Required |
| `departmentId` | ObjectId | Required reference to Department |
| `joiningDate` | Date | Required |
| `employmentStatus` | String | `Active`, `Inactive` |
| `createdBy` | ObjectId | Reference to User |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

Indexes: unique `employeeCode`; unique normalized `workEmail`; index on `departmentId` and `employmentStatus`; unique sparse index on `userId` if the field is optional.

## 5. Collection: departments

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `name` | String | Required, unique (normalized) |
| `description` | String | Optional, length-limited |
| `isActive` | Boolean | Default `true` |
| `createdBy` | ObjectId | Reference to User |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

Do not hard-delete a department that is still assigned to active employees. Reassign employees first or deactivate the department.

## 6. Collection: attendances

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `employeeId` | ObjectId | Required reference to Employee |
| `workDate` | String | Required `YYYY-MM-DD` in configured organization timezone |
| `checkIn` | Date | Optional until checked in |
| `checkOut` | Date | Optional until checked out |
| `status` | String | `Present`, `Late`, `HalfDay`, `Absent` (use only statuses actually implemented) |
| `notes` | String | Optional, HR-only if used |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

Indexes: unique compound index on `{ employeeId: 1, workDate: 1 }`; index on `workDate` and `status`.

Business rules:
- One record per employee per work date.
- Check-out must be later than check-in.
- A user can only create/update their own check-in/check-out through employee endpoints.
- HR/Admin access to organization-wide records is read-only in the minimum version; any manual correction should be explicitly permission-checked and logged.

## 7. Collection: leaves

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `employeeId` | ObjectId | Required reference to Employee |
| `leaveType` | String | `Casual`, `Sick`, `Annual`, `Unpaid` (team may reduce choices) |
| `startDate` | Date | Required |
| `endDate` | Date | Required; same day or after start date |
| `reason` | String | Required, length-limited |
| `status` | String | `Pending`, `Approved`, `Rejected`; default `Pending` |
| `reviewedBy` | ObjectId | Optional reference to User |
| `reviewedAt` | Date | Optional |
| `reviewerComment` | String | Optional, length-limited |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

Indexes: `{ employeeId: 1, startDate: 1, endDate: 1 }`; `{ status: 1, createdAt: -1 }`.

Business rules:
- Employees can only create and view their own requests.
- Only Admin/HR can approve or reject a pending request.
- A user cannot review their own request if they also have an HR/Admin account linked to an employee profile.
- Reject overlapping pending/approved date ranges for the same employee.
- Only pending requests can be reviewed.

## 8. Example documents

### User (passwordHash is illustrative only)

```json
{
  "fullName": "Demo HR Manager",
  "email": "hr@example.com",
  "passwordHash": "$2b$12$example-hash-not-a-real-password",
  "role": "HRManager",
  "isActive": true
}
```

### Employee

```json
{
  "employeeCode": "PC-001",
  "firstName": "Ayesha",
  "lastName": "Khan",
  "workEmail": "ayesha@example.com",
  "designation": "HR Officer",
  "departmentId": "REPLACE_WITH_DEPARTMENT_OBJECT_ID",
  "joiningDate": "2026-01-15T00:00:00.000Z",
  "employmentStatus": "Active"
}
```

## 9. Data integrity notes

- Normalize emails to lowercase before saving.
- Use MongoDB indexes for uniqueness; frontend checks alone are not sufficient.
- Convert and validate IDs before querying.
- Use transactions only when a workflow truly updates multiple documents that must succeed together (and only if the selected MongoDB deployment supports transactions).
- Prefer deactivation/soft deletion for employee accounts to preserve attendance and leave history.
- Never expose `passwordHash` in API responses; use schema `select: false` and explicit response shaping.
