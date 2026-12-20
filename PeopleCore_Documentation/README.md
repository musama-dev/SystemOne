# System One – Human Resource Management System

## Project introduction

**System One** is a web-based Human Resource Management System (HRMS) for a single organization. It helps an organization maintain employee records and manage everyday HR activities from one place. The system replaces scattered spreadsheets and manual request handling with a shared, role-based web application.

The project is being developed as a university semester project by a team of four students using the **MERN stack**:

- **Frontend:** React.js (Vite)
- **Backend:** Node.js and Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** `express-session` + `connect-mongo` using a secure, HTTP-only session cookie

## Agreed semester scope

System One contains six core modules:

1. Authentication and role-based access
2. Employee management
3. Department management
4. Attendance management
5. Leave management
6. Dashboard and basic reports

The system will support three roles: **Admin**, **HR Manager**, and **Employee**. It will be built for one organization, not as a multi-company SaaS product.

## Main users

- **Admin:** manages system access and has full administrative access.
- **HR Manager:** manages employee and department records, reviews attendance, and processes leave requests.
- **Employee:** views their own profile and attendance and submits leave requests.

## What the system will do

An administrator or HR Manager can maintain employee and department information. Employees can sign in, record their daily check-in and check-out, view their attendance history, and submit leave applications. HR Managers or Admins can review leave requests and approve or reject them. The dashboard displays simple workforce totals and attendance/leave summaries.

## Out of scope for this semester

To keep the project achievable and testable, the first version will not include payroll, recruitment, biometric devices, subscription billing, multi-tenant organizations, AI features, complex performance reviews, or a native mobile application.

## Documentation index

| File | Purpose |
|---|---|
| `01_PRD.md` | Product goals, users, features, requirements and acceptance criteria |
| `02_TRD.md` | Technical architecture, stack, project structure and engineering decisions |
| `03_WEB_FLOW.md` | Main user journeys and page navigation flows |
| `04_UI_UX_DESIGN_SPEC.md` | Layout, pages, components and visual design guidance |
| `05_DATABASE_SCHEMA.md` | MongoDB collections, fields, relationships and indexes |
| `06_SECURITY_AND_DATA_PRIVACY.md` | Security controls and handling of personal data |
| `07_AUTHENTICATION_AND_AUTHORIZATION.md` | Login, sessions, roles and permission matrix |
| `08_IMPLEMENTATION_PLAN.md` | Development phases, team responsibilities and testing checklist |
| `09_API_REFERENCE.md` | Proposed REST API routes and permissions |
| `10_ENVIRONMENT_SETUP.md` | Environment variables and local setup guidance |

## Project status

This pack is the agreed **planning and technical specification** for the semester project. It is not the finished application source code. API routes, screens and schemas should be implemented according to these documents. Any change in scope should be discussed by the team and reflected in the documentation before implementation.
