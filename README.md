# 🌸 

A full-stack to-do list app with per-user accounts, priorities, categories,
due dates, and status filters.

**Stack:** React + Vite (frontend) · Node.js + Express (API) · PostgreSQL + Prisma (database) · JWT auth

## Features

- Register / log in — every user only sees their own tasks
- Create, edit, complete, and delete tasks
- Filter by status (pending / completed), priority, and category
- Priorities (Low / Medium / High), categories, and due dates
- Responsive, cute pastel UI

## Project structure

```
cute-todo/
├── backend/     Express API + Prisma + PostgreSQL
└── frontend/    React + Vite client
```

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set `DATABASE_URL` to your PostgreSQL connection string, and
set `JWT_SECRET` to a long random string.

Create the database tables:

```bash
npx prisma migrate dev --name init
```

Run the API:

```bash
npm run dev
```

The API runs on `http://localhost:5000`.

## 2. Frontend setup

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` — the Vite dev server proxies `/api` calls to
the backend automatically (see `vite.config.js`).

## API overview

| Method | Route                    | Description                     |
|--------|---------------------------|----------------------------------|
| POST   | /api/auth/register        | Create an account                |
| POST   | /api/auth/login           | Log in, get a JWT                |
| GET    | /api/tasks                | List tasks (supports filters)    |
| POST   | /api/tasks                | Create a task                    |
| PUT    | /api/tasks/:id            | Edit a task                      |
| PATCH  | /api/tasks/:id/toggle     | Toggle complete/pending          |
| DELETE | /api/tasks/:id            | Delete a task                    |

Filters on `GET /api/tasks`: `?status=pending|completed&priority=LOW|MEDIUM|HIGH&category=Work`

## Notes

- Passwords are hashed with bcrypt; nothing is stored in plain text.
- Every task route is scoped to the logged-in user's ID, so no one can read
  or modify another user's tasks.
