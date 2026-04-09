# Noma

A deliberately small task app designed to be instantly useful and consistently trustworthy. Zero setup, instant capture, obvious status, and total predictability.

## Quick Start

### Docker (recommended)

```bash
docker-compose up
```

Open [http://localhost:3001](http://localhost:3001).

Tasks persist in a Docker volume across restarts.

### Local Development

**Prerequisites:** Node.js 24+

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (separate terminal)
cd frontend
npm install
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173) (proxies `/api` to backend)
- Backend: [http://localhost:3001](http://localhost:3001)

## Architecture

- **Frontend:** React 19 + Vite + TypeScript with CSS Modules
- **Backend:** Express 5 + TypeScript with Drizzle ORM
- **Database:** SQLite (WAL mode) via better-sqlite3
- **Validation:** Zod schemas on all API inputs
- **Security:** Helmet (CSP, X-Frame-Options, etc.), no third-party scripts

## API

| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/api/health` | Health check | `200 { status, timestamp }` |
| GET | `/api/todos` | List all tasks | `200 Todo[]` |
| POST | `/api/todos` | Create task | `201 Todo` |
| PATCH | `/api/todos/:id` | Toggle completion | `200 Todo` |
| DELETE | `/api/todos/:id` | Delete task | `204` |

### Request/Response Shapes

```json
// POST /api/todos
{ "title": "Buy groceries" }

// PATCH /api/todos/:id
{ "completed": true }

// Error response
{ "error": "Title is required", "statusCode": 400 }
```

## Testing

```bash
# Backend unit/integration tests (15 tests)
cd backend && npx vitest run

# E2E tests (8 tests, requires running production server on port 3001)
cd backend && npm run build
cp -r ../frontend/dist ./public
NODE_ENV=production node dist/server.js &
cd ../e2e && npx playwright test
```

## Project Structure

```
├── backend/           # Express API + SQLite
│   ├── src/
│   │   ├── db/        # Schema, connection, migrations
│   │   ├── middleware/ # Validation, error handling
│   │   ├── repository/ # TodoRepository interface + SQLite impl
│   │   ├── routes/    # Health + CRUD endpoints
│   │   ├── schemas/   # Zod validation schemas
│   │   └── types/     # TypeScript interfaces
│   └── __test-utils__/
├── frontend/          # React + Vite SPA
│   └── src/
│       ├── api/       # API client
│       ├── components/ # TaskInput, TaskItem, TaskList, states
│       ├── hooks/     # useTodos
│       └── types/
├── e2e/               # Playwright E2E tests
├── Dockerfile         # Multi-stage production build
├── docker-compose.yml # Single-command deployment
└── _bmad-output/      # BMAD planning artifacts
```

## Design Philosophy

Noma exists to earn a very specific reaction: "I can rely on this without thinking about it." Every design decision optimizes for low interaction cost, not feature breadth. The app should feel immediate, legible, recoverable, and respectful of attention.
