# MJZJ -- Scam / Incident Reporting Platform

A full-stack MERN application for submitting, managing, and moderating scam /
incident reports. It provides a public reporting flow, an authenticated user
dashboard, and a full admin back office (users, platforms, incident types,
dynamic report fields, support messages, and settings).

- **Frontend:** React 18 + Vite 6, Redux Toolkit, React Router 6, shards-react.
- **Backend:** Node.js + Express 5, MongoDB + Mongoose 8, JWT auth, Multer uploads.

---

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm 9+
- A MongoDB database (local `mongod` or MongoDB Atlas)

---

## Project Structure

```
MjzjPk/
  Backend/
    app.js                 # Express app entry point (node app.js)
    config/                # env, mongoose connection, media storage
    controllers/           # request handlers (thin)
    services/              # business logic
    models/                # Mongoose schemas + indexes
    routes/v1/             # versioned REST routes
    middlewares/           # auth, RBAC, validation, security, rate limiting, errors
    validators/            # express-validator rule sets
    utils/                 # ApiError, ApiResponse, asyncHandler, seeder
    public/uploads/        # uploaded avatars + report evidence
    .env.example           # copy to .env
  Frontend/
    index.html             # Vite entry
    vite.config.js
    src/
      config/env.js        # single source of truth for env vars
      store/               # Redux Toolkit slices
      services/            # axios API clients
      views/ components/   # pages + UI
    .env.example           # copy to .env
  README.md
```

---

## Environment Variables

Secrets are never committed. Copy each `.env.example` to `.env` and fill in
real values. All `.env` files are git-ignored and are excluded from the
release archive.

### Backend (`Backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `NODE_ENV` | yes | `development` or `production`. |
| `PORT` | no (5000) | HTTP server port. |
| `MONGODB_URI` | yes | MongoDB connection string (local or Atlas). |
| `JWT_SECRET` | yes in prod | Secret for signing JWTs. Server refuses to start in production if unset/default. |
| `JWT_EXPIRES_IN` | no (7d) | Token lifetime. |
| `CORS_ORIGIN` | prod | Comma-separated allowed frontend origins. |

### Frontend (`Frontend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_BASE_URL` | yes | Backend API base, e.g. `http://localhost:5000/api`. |
| `VITE_API_VERSION` | no (v1) | API version segment. |
| `VITE_APP_NAME` | no | App name in navbar/title. |
| `VITE_ENV_MODE` | no | App environment label. |
| `VITE_BASENAME` | no | Router base path. |
| `VITE_GAID` | no | Google Analytics ID. |
| `VITE_FILE_UPLOAD_URL` / `VITE_GOOGLE_AUTH_URL` / `VITE_FRONTEND_BASE_URL` | no | Derived defaults; override if needed. |

---

## Installation & Run (Development)

### 1. Backend

```bash
cd Backend
cp .env.example .env      # then edit .env
npm install
node app.js               # starts on http://localhost:5000
```

On first start the seeder creates an initial admin account plus default
platforms and incident types. The admin credentials are defined in
`Backend/utils/seeder.js` -- change them before deploying to production.

### 2. Frontend

```bash
cd Frontend
cp .env.example .env      # then edit .env
npm install
npm run dev               # starts on http://localhost:3000
```

---

## Build (Production)

```bash
# Frontend -- outputs static assets to Frontend/build
cd Frontend
npm install
npm run build
npm run preview           # optional: preview the production build

# Backend -- run with a process manager (pm2, systemd, Docker, ...)
cd Backend
npm install --omit=dev
NODE_ENV=production node app.js
```

---

## Deployment Notes

- Set `NODE_ENV=production`, a strong unique `JWT_SECRET`, and `CORS_ORIGIN`
  to your real frontend origin(s). The backend will refuse to start in
  production with a missing/default JWT secret.
- Serve the built frontend (`Frontend/build`) from a static host / CDN and
  point `VITE_API_BASE_URL` at the deployed backend.
- Ensure the `Backend/public/uploads` directory is writable and persisted
  (or swap in object storage) for avatars and report evidence.
- Run the backend behind HTTPS; JWT cookies are issued as Secure + HttpOnly
  in production.

---

## Security

JWT auth (HttpOnly cookie + Bearer), bcrypt password hashing, role-based
access control, per-object ownership checks (IDOR protection), request
validation + sanitization, NoSQL-injection hardening, file-type/size upload
validation, security headers, and rate limiting on auth and the public
contact form. Errors are returned as safe, user-friendly messages with no
internal detail leakage.

---

## Required Dependencies

See `Backend/package.json` and `Frontend/package.json`. Key runtime packages:
express, mongoose, jsonwebtoken, bcryptjs, multer, express-validator, cors,
cookie-parser, morgan (backend); react, react-dom, @reduxjs/toolkit,
react-redux, react-router-dom, axios, shards-react, chart.js (frontend).
