# PeopleCore – Technical Requirements Document (TRD)

**Version:** 1.0  
**Architecture:** MERN client-server application  

## 1. Technical overview

PeopleCore uses a React single-page application for the user interface and a Node.js/Express REST API for business logic. MongoDB stores users, employees, departments, attendance and leave records. The browser communicates with the API over HTTPS in production.

```text
Browser (React + Vite)
        |
        | HTTPS / JSON / Cookie credentials
        v
Node.js + Express REST API
        |
        +---- Authentication and role middleware
        +---- Route / controller / service logic
        |
        v
MongoDB (Mongoose models)
```

## 2. Technology choices

| Area | Technology | Purpose |
|---|---|---|
| Frontend | React.js + Vite | Single-page web application |
| Routing | React Router | Page navigation and protected routes |
| Styling | Tailwind CSS | Responsive interface styling |
| HTTP client | Axios | API communication (`withCredentials: true`) |
| State | React Context | Authentication and shared UI state |
| Backend | Node.js + Express.js | REST API and business logic |
| Database | MongoDB + Mongoose | Document storage and validation |
| Authentication | express-session + connect-mongo | Server-side login sessions stored in MongoDB |
| Password hashing | bcryptjs | One-way password hashing |
| Validation | Zod | Request validation |
| Security middleware | Helmet, CORS, express-rate-limit | Basic API protection |
| Charts | Recharts (optional) | Dashboard visual summaries |

Keep the stack limited. A library should only be added when the team has a clear use for it.

## 3. Application architecture

### Frontend responsibilities
- Render role-specific navigation and pages.
- Validate forms for usability before submission.
- Call backend endpoints and display loading, success and error states.
- Keep authentication state in memory and restore it through `GET /api/auth/me`.
- Never decide security permissions only in the frontend.

### Backend responsibilities
- Authenticate users and authorize each protected operation.
- Validate and normalize all incoming data.
- Apply business rules for attendance and leave requests.
- Query and update MongoDB through Mongoose models.
- Return consistent JSON responses and HTTP status codes.
- Log unexpected errors without returning sensitive details to the browser.

### Database responsibilities
- Store account credentials separately from employee profile data.
- Reference related documents using MongoDB ObjectId values.
- Enforce important uniqueness rules with database indexes.
- Store timestamps for traceability.

## 4. Suggested repository structure

```text
PeopleCore/
├── client/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── hooks/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── validators/
│   ├── utils/
│   ├── scripts/
│   ├── .env.example
│   ├── .gitignore
│   └── server.js
│
├── docs/
└── README.md
```

## 5. Backend request lifecycle

1. Express receives a request.
2. Security and parsing middleware runs (Helmet, CORS, JSON, session, rate limit).
3. Authentication middleware verifies the active session (`req.session.userId`) for protected routes.
4. Authorization middleware checks the role and, where needed, record ownership.
5. Route calls its controller; controller validates input and calls the relevant service/model.
6. API returns a consistent JSON response.
7. Central error middleware handles unexpected errors.

## 6. API conventions

- Base path: `/api`
- Data format: JSON
- Resource names: plural nouns (`/employees`, `/departments`)
- Use `GET` to read, `POST` to create/actions, `PATCH` to partially update, and `DELETE` only where deletion is safe.
- Use pagination for list endpoints: `page` and `limit`.
- Use filters in query parameters, such as `?status=Pending&from=2026-01-01&to=2026-01-31`.
- Return meaningful HTTP statuses: `200`, `201`, `400`, `401`, `403`, `404`, `409` and `500` as appropriate.

Suggested success response:

```json
{
  "success": true,
  "message": "Employee created successfully",
  "data": { }
}
```

Suggested error response:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "workEmail", "message": "Enter a valid email address" }
  ]
}
```

## 7. Configuration and environment

Backend secrets belong in `server/.env`. The frontend may have a non-secret `client/.env` value such as `VITE_API_BASE_URL`. Never put MongoDB credentials, session secrets or other private keys in variables prefixed with `VITE_`, because Vite exposes those values to browser code.

See `10_ENVIRONMENT_SETUP.md` for templates.

## 8. Development and deployment

- Use separate development servers for client and API.
- Use a local MongoDB instance or a protected MongoDB Atlas database.
- Configure the API CORS origin to the exact frontend origin and allow credentials when cookie authentication is used.
- In production, use HTTPS, secure cookies and environment variables supplied by the hosting platform.
- Do not commit `.env`, database dumps or real employee information.

## 9. Technical constraints

- No microservices are required for this semester project.
- No Redis, message queue or Kubernetes is required.
- No public registration is required; create the first Admin using a seed script.
- Build a modular monolith: one Express application with separate routes, controllers, services and models.
