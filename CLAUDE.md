# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Full-stack event services management app with a React/TypeScript frontend and Go backend. Customers can browse services and submit inquiries; admins manage services, inquiries, and dynamic content via a protected dashboard.

## Commands

### Frontend (`frontend/`)

```bash
npm run dev        # Dev server at http://localhost:5173
npm run build      # TypeScript check + Vite production build
npm run lint       # ESLint (strict: 0 warnings allowed)
npm run preview    # Preview production build
```

### Backend (`backend/`)

```bash
go run ./cmd/api/main.go              # Run dev server on :8080
go build -o bin/api ./cmd/api/main.go # Compile binary
```

### Full Stack (Docker)

```bash
docker compose up          # Start all services (mongo, redis, backend, frontend)
docker compose up backend  # Start only backend + deps
```

## Architecture

### Frontend (`frontend/src/`)

- **`context/`** — Three React contexts: `AuthContext` (JWT + admin user), `ContentContext` (dynamic CMS content), `ServiceSelectionContext` (multi-service selection for inquiries)
- **`services/api.ts`** — Single Axios instance with request interceptor (injects Bearer token) and response interceptor (redirects to login on 401)
- **`pages/admin/`** — Protected admin dashboard pages gated by `ProtectedRoute`
- **`types/index.ts`** — All shared TypeScript interfaces
- **`animations/`** — GSAP + ScrollTrigger scroll animations

Path alias `@/` maps to `src/`. Vite dev server proxies `/api` → `http://localhost:8080/api`.

### Backend (`backend/internal/`)

Layered: `handler/` → `models/` + `storage/`

- **`storage/`** — MongoDB and Redis connections; `GetCollection(name)` helper for MongoDB access
- **`handler/`** — Four handlers: auth, service, inquiry, content
- **`middleware/auth.go`** — Validates JWT; checks Redis blacklist (tokens blacklisted on logout)
- **`cmd/api/main.go`** — Registers routes, applies middleware chain: CORS → Auth → Handler

### API Routes

**Public** (`/api/v1`): `GET /services`, `GET /services/:id`, `POST /contact`, `GET /content`, `POST /admin/login`, `GET /health`

**Protected** (`/api/v1/admin`, requires `Authorization: Bearer <token>`): full CRUD for services, inquiry status updates, content upsert, admin management

### Data Storage

- **MongoDB** — Collections: `admins`, `services`, `inquiries`, `content`
- **Redis** — Token blacklist only (key: `blacklist:<token>`, TTL = token expiry)
- **Firebase Storage** — Frontend uploads service images directly; URLs stored in MongoDB

### Auth Flow

JWT (24h expiry, HS256). On login, token returned and stored in `localStorage`. On logout, token added to Redis blacklist. `AuthContext` validates token expiry on load and clears stale tokens.

## Environment Variables

### Frontend (`frontend/.env`)

```
VITE_API_URL=https://...
VITE_WHATSAPP_NUMBER=91...
VITE_CONTACT_EMAIL=...
VITE_FIR_APIKEY=...        # Firebase config for image uploads
VITE_FIR_PROJECTID=...
```

### Backend (`backend/.env`)

```
PORT=8080
MONGO_URI=mongodb+srv://...
MONGO_DB=chennai_events
REDIS_ADDR=...:6379
REDIS_PASS=...
JWT_SECRET=...             # Min 32 chars
ADMIN_EMAIL=...            # Seeds initial superadmin on first run
ADMIN_PASSWORD=...
SMTP_HOST/PORT/USER/PASS/FROM/TO
ALLOWED_ORIGINS=http://localhost:5173,https://...
```

## Deployment

- **Frontend:** Docker (Nginx) or Vercel (`vercel.json` has SPA rewrite rules)
- **Backend:** Docker or Render.com (`render.yaml`; build cmd: `go build -o app ./cmd/api`)
- **Nginx** (`frontend/nginx.conf`): serves SPA with `/index.html` fallback, proxies `/api` to backend
