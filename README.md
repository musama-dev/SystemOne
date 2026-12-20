# System One — Human Resource Management Platform

**System One** is an internal Human Resource Management System (HRMS) built on the MERN stack. It provides one workspace for employee records, department structure, daily attendance tracking, leave approvals and workforce summaries.

## Technology Stack

- **Frontend:** React 19 (Vite), Tailwind CSS v4, React Router, Axios
- **Backend:** Node.js, Express 5, Zod validation, Helmet, CORS, express-rate-limit
- **Database:** MongoDB Atlas with Mongoose
- **Authentication:** `express-session` + `connect-mongo` + `bcryptjs` (HTTP-only session cookie)

## Core Modules & Roles

- **Roles:** `Admin`, `HRManager`, `Employee`
- **Modules:**
  1. Authentication, Role-Based Access Control & Admin User Management
  2. Employee Directory
  3. Department Management
  4. Daily Attendance (`Present` / `Late` based on configurable timezone & cutoff)
  5. Leave Requests & HR Review
  6. Dashboards, Reports & Organization Settings

## Brand Assets

Original vector brand assets are located in `client/public/`:
- `client/public/favicon.svg`
- `client/public/brand/system-one-icon.svg`
- `client/public/brand/system-one-logo.svg`
- `client/public/brand/system-one-logo-dark.svg`

## Local Setup

```bash
# 1. Start the API server (port 5000)
cd server
npm install
npm run dev

# 2. Start the React client (port 5173)
cd client
npm install
npm run dev
```

## Verification Suite

Run the 28-assertion end-to-end API audit against MongoDB:

```bash
cd server && npm run verify
```
