# PeopleCore – Security and Data Privacy

## 1. Purpose

PeopleCore stores employee information, account credentials, attendance records and leave reasons. These details should only be accessible to authorized users and should not be collected or exposed unnecessarily.

## 2. Security principles

- **Least privilege:** each role receives only the access needed for its work.
- **Server-side enforcement:** never trust hidden buttons or frontend route guards as security controls.
- **Data minimization:** store only the fields required by the semester project.
- **Secure defaults:** private pages and APIs require authentication by default.
- **Traceability:** record important administrative decisions where practical.

## 3. Account and password security

- Hash passwords with `bcryptjs`; never store or log plain passwords.
- Use a reasonable password minimum (at least 8 characters for the academic version) and validate on the server.
- Never return password hashes in API responses.
- Apply login rate limiting to reduce password guessing.
- Use generic login errors such as “Invalid email or password” rather than revealing whether an account exists.
- Disable accounts instead of deleting users who have historical records.

## 4. Session and transport security

- Store the session ID in an `HttpOnly` cookie managed by `express-session` (backed by `connect-mongo`), not in browser `localStorage`.
- In production, set `Secure` and an appropriate `SameSite` value; serve the application over HTTPS.
- Set a limited session expiry (`maxAge`) and destroy the session + clear the cookie on logout.
- Configure CORS to allow only the known frontend origin and credentials.
- Rely on `SameSite: 'lax'` session cookies and strict CORS (single frontend origin) for baseline CSRF protection.
- Use HTTPS for all production API traffic.

## 5. Authorization and privacy boundaries

- Employee users can access only their own profile, attendance and leave data.
- HR Manager and Admin can access organization-level HR records according to the permissions table in `07_AUTHENTICATION_AND_AUTHORIZATION.md`.
- Only Admin can assign or change the Admin role.
- Do not include sensitive fields in list responses when they are not required.
- Avoid storing national ID numbers, bank details, medical documents or other highly sensitive information in this semester version.

## 6. Input validation and API protection

- Validate request bodies, query parameters and route IDs on the server.
- Trim strings and normalize email addresses.
- Enforce maximum field lengths and allowed enum values.
- Use Mongoose queries safely; do not pass untrusted query objects directly into MongoDB filters.
- Use Helmet, strict CORS, JSON body-size limits and rate limiting.
- Do not expose stack traces, environment variables, database errors or internal file paths to clients.
- Keep dependencies updated and remove unused packages.

## 7. Data privacy practices

- Use fictional sample employee data in development, screenshots and presentations.
- Do not upload real employee details to public repositories or demo databases.
- Do not log passwords, session IDs, leave reasons or other private content unnecessarily.
- Restrict production database access to the application and authorized maintainers.
- Keep database backups private and delete sample data when it is no longer required.
- Provide a process for an Admin to deactivate a user account.
- Retain attendance and leave history while an employee is inactive, unless the organization has a separately defined retention policy.

## 8. Backup and incident handling

- Keep a private database backup before major schema changes or demos.
- Store backups outside the public repository.
- If a credential is accidentally committed, rotate it immediately; deleting the commit alone is not sufficient.
- If a test account is compromised, deactivate it, reset its password and review relevant logs.

## 9. Semester project privacy checklist

- [ ] `.env` is ignored by Git.
- [ ] No real employee information is used in the demo.
- [ ] Passwords are hashed with bcrypt.
- [ ] Sessions use `express-session` + `connect-mongo` with an HTTP-only cookie.
- [ ] Protected API routes verify authentication.
- [ ] Role and record ownership are checked on the backend.
- [ ] Password hashes and tokens are excluded from responses and logs.
- [ ] Input validation and rate limiting are enabled.
- [ ] CORS allows only the intended frontend origin.
- [ ] Production deployment uses HTTPS and secure cookies.
