# Discipline Tracker

A production-ready, full-stack web app for a student preparing for board exams. Track daily tasks, build a discipline score, write daily reflections, and stay on streaks.

Built with **Next.js (App Router)**, **MongoDB/Mongoose**, **JWT (httpOnly cookies)**, **Tailwind CSS**, **Zustand**, and shadcn-style UI primitives.

---

## Quick Start

```bash
# 1. Install
npm install

# 2. Configure env
cp .env.example .env
# edit MONGODB_URI and JWT_SECRET

# 3. Run dev server
npm run dev
# → http://localhost:3000
```

You'll need a MongoDB instance running locally or a connection string from MongoDB Atlas.

---

## Project Structure

```
.
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── (auth)/               # Public auth pages (login/register)
│   │   ├── (app)/                # Protected pages (dashboard/summary)
│   │   ├── api/                  # REST API routes
│   │   │   ├── auth/             # register, login, logout, me
│   │   │   ├── tasks/            # CRUD + /[id]
│   │   │   ├── reflections/
│   │   │   └── stats/            # today + /weekly
│   │   ├── globals.css
│   │   ├── layout.jsx
│   │   └── page.jsx              # Landing
│   ├── components/               # UI components
│   │   ├── ui/                   # Primitives (Button, Input, Card, Skeleton)
│   │   ├── AuthForm.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProgressBar.jsx
│   │   ├── ReflectionForm.jsx
│   │   ├── TaskItem.jsx
│   │   ├── TaskList.jsx
│   │   ├── ThemeToggle.jsx
│   │   └── Providers.jsx
│   ├── controllers/              # Thin handlers: parse → service → respond
│   │   ├── authController.js
│   │   ├── taskController.js
│   │   ├── reflectionController.js
│   │   └── statsController.js
│   ├── services/                 # Business logic (pure, testable)
│   │   ├── authService.js
│   │   ├── taskService.js
│   │   ├── reflectionService.js
│   │   └── statsService.js
│   ├── models/                   # Mongoose schemas
│   │   ├── User.js
│   │   ├── Task.js
│   │   ├── Reflection.js
│   │   └── Stats.js
│   ├── middlewares/
│   │   ├── authMiddleware.js     # requireAuth (cookie + JWT)
│   │   └── errorHandler.js       # handler() wrapper, ApiError, ok/fail
│   ├── lib/
│   │   ├── apiClient.js          # Browser fetch helpers
│   │   ├── auth.js               # bcrypt + jwt utilities
│   │   ├── db.js                 # Cached Mongoose connection
│   │   ├── utils.js              # cn(), date helpers
│   │   └── validators.js         # Zod schemas
│   ├── store/
│   │   └── useAuthStore.js       # Zustand store
│   └── middleware.js             # Next.js edge middleware (route protection)
├── tailwind.config.js
├── next.config.mjs
├── jsconfig.json
├── .env.example
└── package.json
```

---

## Architecture Decisions

- **Single Next.js app** instead of a separate Express server. Next.js API routes give you the same MVC benefits with less infrastructure (one deploy target, shared types/utilities, edge middleware for protection). The codebase still follows clean architecture: `routes (app/api) → controllers → services → models`.
- **JWT via httpOnly cookies**, not localStorage. Cookies are immune to XSS theft and work seamlessly with Next.js middleware for protected routes.
- **Zod for validation**, both on the server (single source of truth) and easy to reuse client-side. Validation errors are caught centrally and returned as 400s.
- **Centralized error handler** (`handler()` wrapper) — every route handler is wrapped, so thrown `ApiError`s, Zod errors, and Mongo duplicate-key errors become well-formed JSON responses without try/catch noise.
- **Cached Mongoose connection** survives Next.js hot reloads in dev (avoids connection storms).
- **Stats are derived & persisted**: every task mutation triggers `recomputeStatsForDate`, which writes the score and recomputes the streak. This means dashboard reads are O(1).
- **Fixed (recurring) tasks** are materialized lazily: when you load tasks for a date, any "fixed" task templates that don't yet exist for that date are inserted on the fly. Simple, no cron needed.
- **Optimistic UI** for task toggle/delete with revert on failure — feels instant.

---

## Auth Flow

1. **Register / Login** → `POST /api/auth/register` or `/login`
   - Body validated by Zod (`registerSchema` / `loginSchema`).
   - Password hashed with `bcryptjs` (10 rounds).
   - JWT signed with `JWT_SECRET`, set as httpOnly `dt_token` cookie (`SameSite=Lax`, `Secure` in prod, 7-day max-age).
2. **Protected pages** (`/dashboard`, `/summary`) — checked by `src/middleware.js` (Edge). Missing cookie → 302 to `/login?from=…`. Conversely, an authed user hitting `/login` is redirected to `/dashboard`.
3. **Protected APIs** — `requireAuth()` reads the cookie, verifies the JWT, and returns `{ id, email }`. Throws `ApiError(401)` otherwise. The wrapper turns it into a JSON 401.
4. **`GET /api/auth/me`** — used by the client store to hydrate the current user on mount.
5. **Logout** — `POST /api/auth/logout` clears the cookie.

---

## REST API

All responses are `{ success, data }` or `{ success: false, error: { message, details } }`.

### Auth

| Method | Endpoint             | Body                        | Description           |
| ------ | -------------------- | --------------------------- | --------------------- |
| POST   | `/api/auth/register` | `{ name, email, password }` | Register + set cookie |
| POST   | `/api/auth/login`    | `{ email, password }`       | Login + set cookie    |
| POST   | `/api/auth/logout`   | —                           | Clear cookie          |
| GET    | `/api/auth/me`       | —                           | Current user          |

### Tasks (auth required)

| Method | Endpoint                     | Body / Query                         | Description                                                |
| ------ | ---------------------------- | ------------------------------------ | ---------------------------------------------------------- |
| GET    | `/api/tasks?date=YYYY-MM-DD` | —                                    | Tasks for date (default: today). Materializes fixed tasks. |
| POST   | `/api/tasks`                 | `{ title, date?, isFixed? }`         | Create task                                                |
| PATCH  | `/api/tasks/:id`             | `{ title?, isCompleted?, isFixed? }` | Update task                                                |
| DELETE | `/api/tasks/:id`             | —                                    | Delete task                                                |

### Reflections (auth required)

| Method | Endpoint                           | Body / Query                              | Description         |
| ------ | ---------------------------------- | ----------------------------------------- | ------------------- |
| GET    | `/api/reflections?date=YYYY-MM-DD` | —                                         | Reflection for date |
| POST   | `/api/reflections`                 | `{ date?, wentWell, wentWrong, lessons }` | Upsert reflection   |

### Stats (auth required)

| Method | Endpoint            | Description                                                    |
| ------ | ------------------- | -------------------------------------------------------------- |
| GET    | `/api/stats`        | Today's stats: `{ disciplineScore, streak, completed, total }` |
| GET    | `/api/stats/weekly` | 7-day summary: avg score, totals, most-missed tasks, streak    |

### Example

```bash
# Register
curl -i -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Sam","email":"sam@example.com","password":"secret123"}'

# Add a task (uses cookie set above)
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  --cookie "dt_token=..." \
  -d '{"title":"Solve 20 math problems","isFixed":true}'

# Toggle completion
curl -X PATCH http://localhost:3000/api/tasks/<id> \
  -H "Content-Type: application/json" \
  --cookie "dt_token=..." \
  -d '{"isCompleted":true}'

# Today's stats
curl http://localhost:3000/api/stats --cookie "dt_token=..."
```

---

## Discipline Score & Streak

- **Score (0–10)** = `(completed_tasks / total_tasks) * 10`, computed and persisted per day in the `Stats` collection.
- **Streak**: consecutive days with **score ≥ 7.0** (i.e. ≥ 70% completion). Recomputed on every task mutation; future days are cascaded so editing the past keeps the streak consistent.

---

## UI/UX

- Dark/light mode via `next-themes`, persisted in `localStorage` (key: `dt-theme`).
- Tailwind with HSL CSS variables → instant theming, no FOUC (`suppressHydrationWarning` on `<html>`).
- shadcn-style primitives (Button, Input, Card, Skeleton) — copy-pasted, no runtime dep.
- Toast notifications via `sonner`.
- Skeleton loaders for tasks and reflections.
- Optimistic updates for task toggling/deletion.
- Mobile-first responsive grid; navbar collapses to a horizontal pill bar on small screens.

---

## Production Notes

- Set a strong `JWT_SECRET` (≥ 32 random bytes).
- Run behind HTTPS so the `Secure` cookie flag activates.
- For multi-instance deploys, the cached Mongoose connection still works (each instance maintains its own pool).
- Add rate limiting (e.g. `@upstash/ratelimit`) on `/api/auth/*` if exposed to the public internet.
