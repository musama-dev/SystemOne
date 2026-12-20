# PeopleCore – Implementation Plan

## 1. Development approach

Build PeopleCore as a modular monolith. Complete the application in small, working increments. Do not build all screens first and postpone backend integration until the end. Each module should include its UI, API, database model, validation and role checks before it is marked complete.

## 2. Team distribution (four members)

| Team member | Primary ownership | Main deliverables |
|---|---|---|
| Member 1 | Project setup, authentication, layouts and role routing | React/Vite setup, Express setup, login/logout, session middleware, role guards, shared layout |
| Member 2 | Employee and department management | Models, CRUD APIs, forms, tables, search/filter, validation |
| Member 3 | Attendance management | Attendance model, check-in/check-out APIs, history, HR filters and business rules |
| Member 4 | Leave management and dashboard/reports | Leave model, request/review APIs, leave screens, dashboard summary endpoints and reports |

All four members should help with integration, testing, documentation and the final presentation. Each member should review at least one other member's code. **Coordination note:** Member 1 should finish Phases 1 and 2 first (Week 1) so Members 2–4 have working auth middleware and layout before building their modules.

## 3. Implementation phases

### Phase 1 – Project foundation
- Create Git repository and agreed folder structure.
- Create React/Vite client and Express server.
- Configure MongoDB connection and environment variables.
- Add global error handling and basic API health route.
- Agree on naming conventions, API response shape and branch/commit practices.

**Completion check:** client opens, server starts, server connects to MongoDB, and `/api/health` returns success.

### Phase 2 – Authentication and application shell
- Create User model and Admin seed script.
- Implement login, logout and current-user endpoint.
- Add protected API middleware and role authorization.
- Build login page, sidebar, topbar and role-specific navigation.

**Completion check:** each role sees the correct navigation and restricted APIs reject unauthorized requests.

### Phase 3 – Employee and department management
- Create Department and Employee models.
- Implement department and employee APIs.
- Build list, create, edit and detail screens.
- Add search, filters, pagination and form validation.
- Link employee profiles to user accounts only when login access is needed.

**Completion check:** Admin/HR can manage records and employees cannot use management routes.

### Phase 4 – Attendance management
- Create Attendance model and unique employee/date index.
- Implement check-in and check-out business rules.
- Build employee attendance page and HR attendance list.
- Add date and employee filters.

**Completion check:** duplicate check-in is prevented, checkout requires check-in, and employees can only see their own records.

### Phase 5 – Leave management
- Create Leave model.
- Implement leave submission, listing and review endpoints.
- Validate date ranges and overlapping requests.
- Build employee leave form/history and HR review page.

**Completion check:** employee can submit a request, HR/Admin can approve/reject pending requests, and employees see the decision.

### Phase 6 – Dashboard, reports and integration
- Add dashboard summary endpoints for each role.
- Add attendance and leave filters/reports.
- Integrate module navigation and loading/error/empty states.
- Fix cross-module issues and check permissions.

**Completion check:** dashboard numbers match MongoDB records and all main user journeys work end to end.

### Phase 7 – Testing, deployment and submission
- Run the test checklist in this document.
- Add sample demo data using fictional names.
- Prepare README, screenshots, setup instructions and presentation slides.
- Deploy only if required by the instructor; otherwise demonstrate locally.

## 4. Definition of done for a module

A module is complete only when:
- its MongoDB model and indexes are ready;
- its backend routes and controllers work;
- server-side validation and authorization are applied;
- frontend pages support loading, error, empty and success states;
- invalid and unauthorized actions are tested;
- the module is integrated with the shared navigation;
- its setup or usage notes are updated.

## 5. Minimum test checklist

### Authentication and roles
- [ ] Valid login works.
- [ ] Invalid login shows a generic error.
- [ ] Logout removes the session.
- [ ] Expired session is rejected.
- [ ] Employee cannot access Admin/HR APIs.

### Employee and departments
- [ ] Required fields are validated.
- [ ] Duplicate employee code/work email is rejected.
- [ ] Employee can be assigned to a department.
- [ ] Deactivated employee cannot sign in.
- [ ] Department with active employees cannot be removed without reassignment.

### Attendance
- [ ] Employee can check in once per day.
- [ ] Duplicate check-in is rejected.
- [ ] Check-out requires an existing check-in.
- [ ] Check-out cannot be earlier than check-in.
- [ ] Employee cannot view another employee's attendance.

### Leaves
- [ ] End date cannot be before start date.
- [ ] Overlapping requests are rejected according to the agreed rule.
- [ ] Employee can view only their own requests.
- [ ] Employee cannot approve or reject a request.
- [ ] Only pending requests can be reviewed.

### Dashboard and reports
- [ ] Counts match test data.
- [ ] Filters return the correct date/status range.
- [ ] Empty datasets show a useful empty state.

## 6. Git collaboration

- Use one shared `main` branch for stable work.
- Create feature branches such as `feature/auth`, `feature/employees`, `feature/attendance` and `feature/leaves`.
- Merge through pull requests or team review.
- Do not commit `.env`, `node_modules`, build output or real personal data.
- Keep commits small and descriptive.

## 7. Suggested presentation sequence

1. Explain the HR problem and PeopleCore's purpose.
2. Show login and role-based dashboards.
3. Demonstrate adding an employee and assigning a department.
4. Sign in as an employee and perform check-in/check-out.
5. Submit a leave request.
6. Sign in as HR/Admin and approve or reject it.
7. Show dashboard/report updates.
8. Briefly explain MERN architecture, database relationships and security controls.
