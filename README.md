# Kanban Studio

A full-stack Kanban board demo app with JWT auth, SQLite persistence, admin user management, and a polished dark editorial UI.

## Stack

- Backend: Node.js, Express, better-sqlite3, bcryptjs, JWT
- Frontend: React, Vite, Tailwind CSS, dnd-kit, Framer Motion, Lucide, Sonner
- Database: SQLite file at `backend/kanban.db`

## Setup

```bash
npm install
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Demo Credentials

- Admin: `admin@demo.com` / `admin123`
- Member: `member@demo.com` / `member123`

## Features

- Login and registration with JWT stored in localStorage
- Seeded SQLite database with users, board, columns, and sample cards
- Four-column Kanban board with drag and drop and optimistic move updates
- Card create, edit, and delete modal
- Admin-only user management with role editing and self-delete protection
- About page with animated team and stack sections
- Responsive sticky sidebar on desktop and bottom navigation on mobile

## Project Structure

```text
kanban-app/
  backend/
    server.js
    db.js
    middleware/
    routes/
  frontend/
    src/
      api/
      components/
      context/
      pages/
  README.md
```

## Notes

- The database is seeded automatically on first backend start.
- The app is designed to run fully offline after dependencies are installed.
- If you want a fresh seed, stop the app and delete `backend/kanban.db`.
