# Kanban Studio — Agent Instructions

Full-stack Kanban board app with JWT auth, SQLite, drag-and-drop, and admin user management.
See [README.md](README.md) for a user-facing overview and demo credentials.

## Dev Commands

```bash
npm install          # Install all workspace deps (root runs both backend + frontend)
npm run dev          # Start backend (:3001) + frontend Vite dev server (:5173) concurrently
npm run build        # Build frontend production bundle
npm run start        # Start backend in production mode
```

Fresh database: stop the app and delete `backend/kanban.db` — it is re-seeded automatically on next start.

## Architecture

```
backend/            Express REST API + SQLite
  server.js         Entry point; mounts routes, global error handler
  db.js             All DB queries (synchronous — better-sqlite3)
  middleware/auth.js requireAuth / requireAdmin middleware
  routes/           auth, boards, cards, users
frontend/           React + Vite SPA
  src/api/client.js Injects Bearer token; handles 401 → redirect
  src/context/      AuthContext holds user/token state from localStorage
  src/pages/        One file per route (Login, Board, Users, About)
  src/components/   Shared UI (AppShell, KanbanBoard, CardDialog)
```

**API base URL**: `http://localhost:3001/api`  
**Auth**: JWT in `localStorage` (`kanban-token`, `kanban-user`), 7-day expiry  
**Roles**: `admin` (user management) | `member` (board + cards)

## Critical Conventions

- **`db.js` calls are synchronous** — `better-sqlite3` is a blocking-sync driver. Never `await` functions imported from `db.js`. See [async-patterns instructions](.github/instructions/async-patterns.instructions.md) for the full rule.
- **All Express route handlers must be `async`** with `try/catch` and `next(err)`. See [async-patterns instructions](.github/instructions/async-patterns.instructions.md).
- **Card position** is an integer within a column. After deleting or moving cards, `normalizePositions(columnId)` in `db.js` resets indices to `0, 1, 2, …`.
- **Passwords** are bcrypt-hashed. Never store or log plain-text passwords.
- **Role values** are string literals `'admin'` or `'member'` — no enum type in SQLite.

## Key Files

| File | Purpose |
|---|---|
| `backend/db.js` | All DB access; schema creation + seeding on startup |
| `backend/server.js` | Route mounting, CORS, global error handler |
| `frontend/src/api/client.js` | Centralised HTTP client (token injection, error shaping) |
| `frontend/src/context/AuthContext.jsx` | Auth state, route guards (`ProtectedRoute`, `AdminRoute`) |
| `frontend/src/components/KanbanBoard.jsx` | Drag-and-drop with dnd-kit; optimistic card moves |
