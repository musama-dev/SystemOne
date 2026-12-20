# PeopleCore – Environment and Local Setup

## 1. Environment file locations

```text
PeopleCore/
├── client/
│   └── .env            # frontend public configuration only (optional)
└── server/
    ├── .env            # backend secrets; never commit
    └── .env.example    # safe template; commit this file
```

## 2. Backend environment template

Create `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/peoplecore
SESSION_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
ORG_TIMEZONE=Asia/Karachi
```

Create `server/.env.example` with the same variable names and safe placeholder values. Do not put real credentials in the example file.

## 3. Frontend environment template

Optional `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Only put non-secret browser configuration in `VITE_` variables. Never put `MONGO_URI`, `SESSION_SECRET` or private API keys in the client environment.

## 4. Backend packages

From the `server` directory, install the packages used by the design:

```bash
npm install express mongoose dotenv cors express-session connect-mongo bcryptjs helmet express-rate-limit zod
npm install --save-dev nodemon
```

Add scripts to `server/package.json`:

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

## 5. Frontend packages

From the `client` directory, install the core packages:

```bash
npm install react-router-dom axios
```

Optional packages, only if used:

```bash
npm install @reduxjs/toolkit react-redux recharts lucide-react
```

Configure Tailwind CSS using the installation instructions for the version selected by the team. Keep all team members on the same major version.

## 6. Git ignore

Add the following to `server/.gitignore` (or the root `.gitignore`):

```gitignore
node_modules/
.env
.env.*
!.env.example
dist/
coverage/
*.log
```

If using one root `.gitignore`, also ignore client build output and local editor files as needed.

## 7. Local run order

1. Start MongoDB locally or prepare a private MongoDB Atlas connection.
2. Create `server/.env` and `client/.env` if needed.
3. Install server and client dependencies.
4. Start the backend from `server` using `npm run dev`.
5. Start the frontend from `client` using `npm run dev`.
6. Open the Vite URL shown in the terminal (normally `http://localhost:5173`).
7. Create the first Admin with the controlled seed script before testing login.

## 8. Important notes

- Keep `server/.env` private and do not share it in screenshots or GitHub.
- The backend must configure CORS with `origin: CLIENT_URL` and `credentials: true` for cookie-based authentication.
- Configure Axios with `withCredentials: true` (or Fetch with `credentials: 'include'`).
- Local development may use HTTP with `secure: false` cookies. Production must use HTTPS and secure cookies.
- Never use real employee data for classroom demos.
