# PeopleCore – Authentication and Authorization Design

## 1. Authentication approach

PeopleCore uses email-and-password login. User accounts are created by an Admin/controlled setup process; public self-registration is not included in the semester scope.

### Login sequence
1. User submits email and password from the login page.
2. Backend normalizes the email and finds an active user.
3. Backend compares the submitted password with `passwordHash` using bcrypt.
4. If valid, backend regenerates the session, stores `req.session.userId` and `req.session.role` in MongoDB via `connect-mongo`.
5. `express-session` automatically sets the signed session ID in an HTTP-only cookie.
6. Frontend calls `GET /api/auth/me` to load the current user and role.

### Logout sequence
1. Frontend sends `POST /api/auth/logout` with credentials.
2. Backend calls `req.session.destroy(...)` and clears the session cookie using matching cookie settings.
3. Frontend clears in-memory user state and navigates to `/login`.

## 2. Session guidance

Store only minimal identity data in the session:

```json
{
  "userId": "USER_OBJECT_ID",
  "role": "HRManager"
}
```

Do not place passwords, private employee fields or other sensitive personal information in the session. Sign the session cookie with `SESSION_SECRET` from the backend environment. Set a limited expiry (for example, 8 hours for a university demo) and require re-login after expiration.

## 3. Cookie guidance

Suggested cookie options:
- `httpOnly: true`
- `secure: true` in production; `false` only for local HTTP development
- `sameSite: 'lax'` where frontend and API deployment allow it
- `path: '/'`
- limited `maxAge`

The frontend must send credentials with API requests. Configure CORS with the exact frontend origin and `credentials: true`. Do not use `Access-Control-Allow-Origin: *` with credentials. If deploying behind a reverse proxy (such as Render or Railway), enable `app.set('trust proxy', 1)` so secure cookies work properly.

## 4. Authorization model

Use role-based access control (RBAC). Every backend route must specify the required role or ownership check.

| Feature | Admin | HR Manager | Employee |
|---|---:|---:|---:|
| View admin dashboard | Yes | Yes | No |
| View employee dashboard | Yes | Yes | Yes (own data) |
| Create/update employees | Yes | Yes | No |
| Deactivate employees / departments | Yes | No | No |
| Create/update departments | Yes | Yes | No |
| View organization attendance | Yes | Yes | No |
| Check in/out | Optional for linked Admin employee profile | Optional for linked HR employee profile | Yes (own) |
| View own attendance | Yes, if linked to employee profile | Yes, if linked to employee profile | Yes |
| Submit own leave | Yes, if linked to employee profile | Yes, if linked to employee profile | Yes |
| Review leave requests | Yes | Yes | No |
| View basic organization reports | Yes | Yes | No |
| Change user role / create Admin | Yes | No | No |
| Manage system settings (cutoff time, org name, timezone) | Yes | No | No |

For simplicity, Admin and HR accounts may not have employee profiles in the first version. In that case, their check-in and own leave actions are not available.

## 5. Middleware responsibilities

- `requireAuth`: verify `req.session.userId`, load the active user from MongoDB and attach a safe user object to the request.
- `allowRoles(...roles)`: allow only the listed roles.
- `requireSelfOrHR`: allow an Employee to access only their linked employee record, or allow Admin/HR according to policy.
- `notFound`: return a standard 404 response.
- `errorHandler`: return safe error messages without exposing internal details.

## 6. Account lifecycle

- Create initial Admin with a seed script that reads credentials from environment variables or prompts the maintainer; never hardcode a real password in source code.
- Admin/HR can create employee records and, when login access is needed, create a linked user account with a temporary password or invite flow.
- Employee status changes to inactive should also disable the linked user account.
- Password reset can be handled by Admin resetting a temporary password for this semester version; email-based reset is optional and out of scope unless required by the instructor.

## 7. Authentication test cases

1. Correct credentials create a session and load the dashboard.
2. Wrong credentials return a generic error.
3. Inactive user cannot log in.
4. Missing/expired/invalid session cannot access protected APIs.
5. Employee cannot access HR-only endpoints.
6. Employee cannot request another employee's attendance or leave records by changing an ID.
7. HR Manager cannot create or promote an Admin.
8. Logout clears the cookie and the next protected request is unauthorized.
