# PeopleCore – Product Requirements Document (PRD)

**Document type:** Product Requirements Document  
**Version:** 1.0  
**Product:** PeopleCore – Human Resource Management System  
**Project type:** University semester project  

## 1. Product overview

PeopleCore is a web application that helps a single organization manage employee information and routine HR operations. It provides one central place for employee records, departments, attendance, leave requests and basic workforce reports.

## 2. Problem statement

Small organizations may manage employee details, attendance and leave applications using separate spreadsheets, paper forms or messages. This can lead to duplicate records, delayed approvals, missing information and difficulty preparing summaries. PeopleCore aims to make these basic processes organized, traceable and easier to access.

## 3. Product goals

- Store employee and department information in one database.
- Provide secure login and role-based access for three user roles.
- Allow employees to record and review their own attendance.
- Allow employees to submit leave requests online.
- Allow authorized HR staff to approve or reject leave requests.
- Present useful employee, attendance and leave summaries on a dashboard.
- Demonstrate a complete full-stack application using React, Node.js, Express and MongoDB.

## 4. Target users and roles

### 4.1 Admin
- Access the administrative dashboard.
- Create, update, view and deactivate employee records.
- Create, update and manage departments.
- Manage user account status and roles.
- View attendance and leave information across the organization.
- Review leave requests and view reports.

### 4.2 HR Manager
- View and manage employee records.
- Manage department information.
- View organization attendance records.
- Review, approve or reject leave requests.
- View dashboard summaries and reports.
- Cannot promote a user to Admin or change critical system settings.

### 4.3 Employee
- Sign in and sign out.
- View their own profile.
- Check in and check out for the current workday.
- View their own attendance history.
- Submit leave requests and view their status.
- Cannot view or edit another employee's private records.

## 5. Product scope and modules

### Module 1 – Authentication and access control
- Login using registered email and password.
- Logout and session expiration.
- Protected frontend routes and protected backend API routes.
- Role-based authorization for Admin, HR Manager and Employee.
- Initial Admin account created through a controlled seed process; public registration is not required.

### Module 2 – Employee management
- Create, view, search, filter and update employee profiles.
- Assign an employee to a department and job designation.
- Store employee code, name, work email, contact number, joining date and employment status.
- Deactivate an employee instead of permanently deleting historical records.

### Module 3 – Department management
- Create, view, update and deactivate departments.
- Display employees assigned to each department.
- Prevent deletion/deactivation when it would leave active employees without a valid department, unless those employees are reassigned first.

### Module 4 – Attendance management
- Employee can check in once per workday and check out once after check-in.
- Employee can view their own attendance history.
- Admin and HR Manager can view attendance records for the organization and filter by employee/date.
- Attendance status uses one simple rule: check-in on or before `09:15` (in `ORG_TIMEZONE`) is marked `Present`; check-in after `09:15` is marked `Late`.
- A unique employee-and-date rule prevents duplicate daily attendance records.

### Module 5 – Leave management
- Employee can submit a leave request with leave type, start date, end date and reason.
- Employee can view their own requests and their status.
- Admin and HR Manager can view pending requests and approve or reject them with an optional reviewer comment.
- The system validates that the end date is not before the start date.
- The system should prevent overlapping pending or approved leave requests for the same employee.
- Employees cannot approve their own leave requests.

### Module 6 – Dashboard and basic reports
- Admin/HR dashboard shows total active employees, total departments, today's attendance count and pending leave requests.
- Employee dashboard shows their own attendance summary and leave request status.
- Attendance report can be filtered by date range or month.
- Leave report can be filtered by status and date range.
- Reports are read-only summaries; advanced report builders are not part of this version.

## 6. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | Registered users can log in and log out. | Must |
| FR-02 | The application enforces role permissions on the server. | Must |
| FR-03 | Admin/HR can create, view, update and deactivate employees. | Must |
| FR-04 | Admin/HR can manage departments. | Must |
| FR-05 | Employees can check in and check out once per day. | Must |
| FR-06 | Employees can view their attendance history. | Must |
| FR-07 | Admin/HR can view and filter organization attendance. | Must |
| FR-08 | Employees can submit and view leave requests. | Must |
| FR-09 | Admin/HR can approve or reject leave requests. | Must |
| FR-10 | Dashboard cards display accurate summary counts. | Must |
| FR-11 | Users can search and paginate employee lists. | Should |
| FR-12 | The interface works on desktop and tablet-sized screens. | Should |

## 7. Non-functional requirements

- **Security:** passwords are never stored as plain text; private routes and APIs require authentication.
- **Authorization:** every protected backend operation checks the user's role and record ownership.
- **Usability:** common tasks should be reachable from the sidebar in a small number of steps.
- **Performance:** list endpoints should support pagination; dashboard queries should avoid returning full collections.
- **Reliability:** server errors should return consistent error responses and should not expose stack traces to users.
- **Maintainability:** frontend pages, backend routes, controllers and database models should be separated.
- **Responsive design:** core pages should remain usable on desktop, tablet and mobile widths.
- **Data integrity:** unique employee codes, unique work emails, unique department names and one attendance record per employee per date should be enforced.

## 8. Success criteria / acceptance criteria

The semester project is considered functionally complete when:
1. Admin, HR Manager and Employee accounts can sign in and see the correct menus.
2. An unauthorized role cannot access restricted APIs by manually entering an endpoint.
3. Admin/HR can create and update an employee and assign a department.
4. Employees can check in, check out and view their own attendance.
5. Employees can submit leave requests and HR/Admin can approve or reject them.
6. Dashboard totals match the records stored in MongoDB.
7. Invalid input produces clear validation messages.
8. The application can be installed and run using the README/setup instructions.

## 9. Assumptions and constraints

- The system is for one organization.
- The first version uses manual browser-based check-in/check-out, not biometric hardware or GPS verification.
- Attendance date and time handling will use one configured organization timezone consistently.
- No payroll or banking information is stored.
- The project is an academic prototype and must use sample/demo data during presentations.

## 10. Out of scope

Payroll, tax calculations, recruitment, applicant tracking, biometric attendance, GPS tracking, multi-company tenancy, paid subscriptions, AI features, mobile apps and third-party HR integrations.
