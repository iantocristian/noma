---
stepsCompleted:
  - step-01-init
  - step-02-context
  - step-03-starter
  - step-04-decisions
  - step-05-patterns
  - step-06-structure
  - step-07-validation
  - step-08-complete
status: 'complete'
completedAt: '2026-04-09'
inputDocuments:
  - prd.md
  - product-brief-noma-todo-app.md
  - product-brief-noma-todo-app-distillate.md
  - docs/requirements.md
workflowType: 'architecture'
project_name: 'Noma'
user_name: 'Cristiano'
date: '2026-04-09'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**

38 FRs across 8 capability areas. The core is a four-operation CRUD (create, view/list, toggle completion, delete) with an undo mechanism for deletion. The system exposes identical functionality through two surfaces: a responsive SPA and a REST API. Tasks created through either surface are indistinguishable in storage and display (FR13).

Architecturally significant FRs:
- **Optimistic UI with failure recovery** (FR17, FR18): The frontend must apply mutations immediately and handle server-side failures by preserving user input in-place with retry affordance. This requires a state management layer that can track pending/confirmed/failed mutation states.
- **Undo for deletion** (FR6): Deletion must be reversible within a time window. This implies either soft-delete with deferred hard-delete, or client-side undo that re-creates the task. The choice affects API design and storage schema.
- **Consistent API error shape** (FR27, FR28): All error responses follow a predictable structure. The backend needs centralized error handling middleware.
- **Environment-configurable deployment** (FR38): Backend and frontend must externalize configuration (API URL, port, storage path) via environment variables.

**Non-Functional Requirements:**

21 NFRs across 4 quality dimensions. The most architecturally significant:

| NFR | Architectural Impact |
|-----|---------------------|
| NFR1: API p95 < 150ms | Lightweight framework, efficient DB access, no heavy middleware chains |
| NFR2: UI p95 < 200ms | Optimistic updates mandatory, minimal render overhead |
| NFR4: Bundle < 200KB gzipped | Constrains framework choice, must tree-shake aggressively |
| NFR5: Content-hashed assets | Build toolchain must support hash-based filenames + proper cache headers |
| NFR6: Parameterized queries, safe rendering | No raw SQL, no `dangerouslySetInnerHTML` or equivalent |
| NFR7: Strict CSP, no unsafe-inline | All JS must be external files, no inline event handlers or script tags |
| NFR13: Visible failure state for every optimistic action | Frontend state machine must model pending/success/error per mutation |
| NFR16: State convergence | After reload, UI matches server. Optimistic state layer must not persist stale data |
| NFR20: Repository abstraction | Storage accessed through interface, not direct DB calls in business logic |
| NFR21: docker-compose up + documented test commands | DX-first developer experience; no manual setup steps |

**Scale & Complexity:**

- Primary domain: Full-stack web application (SPA + REST API + SQLite)
- Complexity level: Low -- single user, single node, four operations, no real-time, no multi-tenancy
- Estimated architectural components: 8-10 (API server, router, controllers, validation, repository, DB, frontend app shell, state management, UI components, Docker orchestration)

### Technical Constraints & Dependencies

- **Runtime:** Node.js v24, npm 11 (available on target machine)
- **Containerization:** Docker 29, Compose v5
- **No external runtime dependencies:** All assets self-served, no CDN, no third-party scripts (NFR10)
- **CSP constraint:** No `unsafe-inline` for scripts. Frontend build must produce only external JS files with proper hashing. This eliminates frameworks or build tools that inject inline scripts by default.
- **Single-origin production:** Frontend and backend served as a single origin in production (via reverse proxy or static-asset serving from the backend). CORS needed only for development.
- **Storage:** File-based single-node (SQLite indicated by distillate). Must be abstracted behind repository interface for future migration.
- **Test tooling:** Vitest for unit/integration, Playwright for E2E (per distillate context)

### Cross-Cutting Concerns Identified

1. **Optimistic state management** -- Spans frontend state layer, API client, and error UI. Every mutation follows: apply optimistically → send request → confirm or rollback with visible indicator. Must converge with server state on reload.
2. **Input validation** -- Enforced at two boundaries: frontend (immediate feedback) and backend (authoritative). Same rules (1-256 chars, non-empty, trimmed) at both layers.
3. **Error handling** -- Centralized on backend (consistent JSON shape, no stack traces). Layered on frontend (page-level error, per-mutation failure, retry affordance).
4. **Accessibility** -- Semantic HTML, ARIA live regions, keyboard navigation, focus management, color contrast. Affects every UI component, not just a wrapper.
5. **Security headers** -- Applied globally via backend middleware. CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy.
6. **Health monitoring** -- `GET /api/health` checks process + storage reachability. Used by Docker health checks and potentially by frontend for connection status.
7. **Configuration** -- Environment-variable driven for port, storage path, API URL, CORS origins. Shared pattern across backend, frontend build, and Docker Compose.

## Starter Template Evaluation

### Primary Technology Domain

Full-stack web application: SPA frontend + REST API backend + SQLite persistence. No off-the-shelf full-stack starter (T3, RedwoodJS) fits -- the product is too intentionally minimal and the deployment model (Docker Compose, self-hosted, no cloud) doesn't match what those frameworks optimize for. Separate, minimal starters for frontend and backend, composed via Docker Compose.

### Starter Options Considered

#### Frontend

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| `npm create vite@latest -- --template react-ts` | Minimal, fast, well-maintained. Vite 5/6 + React 18 + TS 5.4. ~200ms dev server cold start. Tree-shakes well for bundle target. | Bare -- no routing, state management, or testing included. | **Selected.** Minimal surface, adds only what we choose. CSP-compatible out of the box. |
| Create React App | Legacy, officially deprecated. Webpack-based. | Slow builds, no active maintenance. | Rejected. |
| Next.js / Remix / SvelteKit | Full-featured, SSR-capable. | Overkill -- SSR not needed, larger bundles, CSP complications. | Rejected. |

#### Backend

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| Express + TypeScript | Massive ecosystem (96M weekly downloads), universal familiarity, extensive middleware library, @types/express well-maintained. | No built-in validation or logging. Slightly slower than alternatives. | **Selected.** Team familiarity, ecosystem breadth, and middleware availability outweigh raw performance delta for a 4-endpoint single-user API. |
| Fastify + TypeScript | 2.5-3x faster. First-class TypeScript. Built-in JSON Schema validation. Pino logging included. | Smaller ecosystem (5.4M downloads). Less familiar. | Considered. Performance advantage unnecessary at this scale. |
| NestJS | Full framework, DI, decorators. | Heavy for a 4-endpoint CRUD API. | Rejected -- over-engineered. |

#### Database

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| Drizzle ORM + better-sqlite3 | Type-safe schema + queries. Automatic migrations. Uses better-sqlite3 as driver. Multi-driver flexibility for NFR20 migration path. | Additional dependency layer. | **Selected.** Type safety matches NFR19. Driver-swappable architecture satisfies NFR20 repository abstraction. |
| better-sqlite3 (direct) | Fastest synchronous driver. Minimal. | No type-safe queries. Manual schema management. Harder to abstract for NFR20. | Viable but requires more manual work. |
| Prisma | Mature ORM, excellent TypeScript. | Heavier runtime, generated client, slower cold starts. | Rejected -- too heavy for 1-table schema. |

### Selected Stack

| Layer | Technology | Version (verified 2026-04) |
|-------|-----------|---------------------------|
| Frontend framework | React | 18.x |
| Frontend build | Vite | 5.x / 6.x |
| Frontend language | TypeScript | 5.4+ (strict mode) |
| Backend framework | Express | 4.x / 5.x |
| Backend language | TypeScript | 5.4+ (strict mode) |
| Database driver | better-sqlite3 | latest stable |
| ORM | Drizzle ORM | latest stable |
| Unit/integration tests | Vitest | latest stable |
| E2E tests | Playwright | latest stable |
| Containerization | Docker + Compose | v29 / v5 |

### Initialization Commands

```bash
# Frontend
npm create vite@latest frontend -- --template react-ts

# Backend (manual setup)
mkdir backend && cd backend && npm init -y
npm install express helmet cors drizzle-orm better-sqlite3
npm install -D typescript @types/express @types/better-sqlite3 @types/cors drizzle-kit vitest tsx @types/node
```

### Architectural Decisions Provided by Stack

**Language & Runtime:** TypeScript 5.4+ with strict mode across frontend and backend (NFR19). Node.js v24 runtime.

**Build Tooling:** Vite for frontend (Rollup-based production builds, content-hashed filenames -- NFR5). tsx for backend dev, tsc for production.

**Testing:** Vitest for unit + integration (frontend and backend). Playwright for E2E against production build.

**Code Organization:** Co-located monorepo with `frontend/` and `backend/` directories at project root.

**Production Serving:** `express.static` serves the frontend build from the backend process, creating single-origin deployment (no reverse proxy required). CORS needed only for development.

**Note:** Project initialization using these commands should be the first implementation story.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Data: Client-side undo strategy, UUID v7 for IDs, Drizzle migrations
- Frontend: TanStack Query for state management, CSS Modules for styling
- API: Flat error shape, no success envelope, 204 for DELETE, Zod for validation
- Infrastructure: Multi-stage Docker builds, port configuration

**Deferred Decisions (Post-MVP):**
- Pagination, rate limiting, API versioning, CI/CD pipeline

### Data Architecture

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Deletion strategy | Client-side undo | DELETE is permanent on server. Client holds deleted task in memory for undo window (~5s), re-creates via POST if user undoes. Keeps storage clean, API truly RESTful. |
| ID generation | UUID v7 | Time-ordered, globally unique, zero collision across API and UI creation paths (FR13). Generated server-side. |
| Schema | Single `todos` table | `id` (text, UUID v7, PK), `title` (text, 1-256 chars, not null), `completed` (integer/boolean, default 0), `createdAt` (text, ISO 8601), `updatedAt` (text, ISO 8601) |
| Migrations | Drizzle Kit | `drizzle-kit push` for dev, checked-in SQL migrations for production. |
| Storage location | `/data/noma.db` | Docker volume-mounted. Configurable via `DATABASE_PATH` env var. |

### Authentication & Security

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Authentication | None (v1) | PRD commitment. Architecture supports future addition. |
| CORS | Dev-only via `cors` package | Enabled when `NODE_ENV=development`. Production serves frontend from backend (single origin). |
| Body size limit | `express.json({ limit: '64kb' })` | Max title is 256 chars. 64KB is generous while protecting against payload abuse. |
| Security headers | `helmet` | Configures CSP (no unsafe-inline), X-Content-Type-Options, X-Frame-Options, Referrer-Policy per NFR7. |
| Input validation | Zod | Server-side validation middleware using Zod schemas. Frontend validates for UX, backend validates for authority. Zod provides TypeScript type inference from schemas. |

### API & Communication Patterns

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Error shape | `{ "error": "message", "statusCode": 400 }` | Flat, predictable, sufficient for v1. |
| Success responses | No envelope | `GET /api/todos` returns `[...]`, `POST` returns `{...}`. Clean REST. |
| DELETE response | 204 No Content | RESTful. Client has task data in memory for undo. |
| PATCH semantics | Partial update | `PATCH /api/todos/:id` accepts `{ "completed": true }`. Returns updated task (200 OK). |
| Error handling | Centralized Express error middleware | Single `(err, req, res, next)` handler. Catches all unhandled errors, formats to consistent shape, strips stack traces in production (NFR8). |

### Frontend Architecture

| Decision | Choice | Rationale |
|----------|--------|-----------|
| State management | TanStack Query | Built-in optimistic mutations, error recovery, retry, state convergence (NFR13, NFR16, FR17-18). |
| Styling | CSS Modules | Scoped, zero runtime, Vite-native. Keeps bundle under 200KB (NFR4). |
| Component structure | Flat with co-located styles | `src/components/TaskList.tsx` + `TaskList.module.css`. ~6 components. |
| Routing | None | Single-route SPA. No router library. |
| API client | Fetch API wrapper | Thin wrapper around native `fetch`. TanStack Query handles caching/retry. |

### Infrastructure & Deployment

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Port (backend) | 3001 (configurable via `PORT`) | Avoids common dev port conflicts. |
| Port (frontend dev) | 5173 (Vite default) | Standard. |
| Docker builds | Multi-stage | Build and production stages. Non-root user in production. |
| Health check | `GET /api/health` in Dockerfile | Checks process + SQLite reachability. |
| Data persistence | Docker volume at `/data/` | SQLite at `/data/noma.db`. Survives container recreation (NFR11). |
| Logging | Pino (standalone) | Structured JSON in production, pretty-printed in dev. Added explicitly since Express doesn't bundle a logger. |
| Environment config | Dotenv + env vars | `.env` for dev, `docker-compose.yml` `environment:` for production. Variables: `PORT`, `DATABASE_PATH`, `NODE_ENV`, `CORS_ORIGIN`. |
| Static serving | `express.static` | Serves frontend build in production. Single origin, no reverse proxy needed. |

### Decision Impact Analysis

**Implementation Sequence:**
1. Project scaffolding (Vite + Express init, TypeScript config, monorepo structure)
2. Database schema + Drizzle config + repository layer
3. API routes + Zod validation + error middleware + helmet
4. Frontend API client + TanStack Query setup
5. UI components + CSS Modules + accessibility
6. Optimistic updates + error states + undo
7. Docker builds + Compose + health checks
8. Test suite (unit → integration → E2E)

**Cross-Component Dependencies:**
- TanStack Query config depends on API error shape (must parse flat error format)
- Zod schemas can be shared or mirrored between frontend validation and backend validation
- Docker health check depends on `/api/health` endpoint
- `express.static` depends on frontend build output path
- Environment variables must be consistent across backend code, Docker Compose, and Vite build config

## Implementation Patterns & Consistency Rules

### Naming Patterns

**Database Naming:**
- Tables: `snake_case`, plural (`todos`)
- Columns: `camelCase` in Drizzle schema (`createdAt`, `updatedAt`), mapped to `snake_case` in SQLite (`created_at`, `updated_at`) via Drizzle column naming config
- Primary keys: `id`
- Timestamps: `createdAt`, `updatedAt`

**API Naming:**
- Endpoints: plural nouns, lowercase (`/api/todos`, `/api/todos/:id`, `/api/health`)
- Route parameters: `:id` (Express convention)
- JSON field names: `camelCase` (`createdAt`, `updatedAt`, `statusCode`)
- No trailing slashes

**Code Naming:**
- Files: `camelCase` for utilities/services (`todoRepository.ts`, `errorHandler.ts`), `PascalCase` for React components (`TaskList.tsx`, `TaskItem.tsx`)
- CSS Modules: `PascalCase` matching component (`TaskItem.module.css`)
- Functions: `camelCase` (`createTodo`, `getTodos`, `handleSubmit`)
- Variables: `camelCase` (`todoList`, `isLoading`)
- Constants: `UPPER_SNAKE_CASE` for env/config (`DATABASE_PATH`, `DEFAULT_PORT`)
- Types/Interfaces: `PascalCase`, no `I` prefix (`Todo`, `CreateTodoRequest`, `ApiError`)
- Zod schemas: `camelCase` with `Schema` suffix (`createTodoSchema`, `updateTodoSchema`)

### Structure Patterns

**Test Location:**
- Tests co-located with source: `todoRepository.test.ts` next to `todoRepository.ts`
- E2E tests in project root: `e2e/` directory
- Test utilities: `__test-utils__/` within each package

**Component Organization:**
- Flat structure in `frontend/src/components/`
- Co-located CSS Modules: `TaskItem.tsx` + `TaskItem.module.css` in same directory
- No barrel exports (`index.ts`) -- import directly from component files

**Backend Organization:**
- `backend/src/routes/` -- Express route handlers
- `backend/src/middleware/` -- error handler, validation, security
- `backend/src/db/` -- Drizzle schema, migrations, connection
- `backend/src/repository/` -- data access layer (repository interface + SQLite implementation)
- `backend/src/app.ts` -- Express app setup (middleware, routes)
- `backend/src/server.ts` -- entry point (listen, graceful shutdown)

**Config Files:**
- Root level: `docker-compose.yml`, `.gitignore`, `README.md`
- Per-package: `tsconfig.json`, `package.json`, `vitest.config.ts`
- Environment: `.env.example` checked in (template), `.env` gitignored

### Format Patterns

**API Response Formats:**

Success (single item):
```json
{ "id": "...", "title": "...", "completed": false, "createdAt": "...", "updatedAt": "..." }
```

Success (list):
```json
[{ "id": "...", "title": "...", "completed": false, "createdAt": "...", "updatedAt": "..." }]
```

Error:
```json
{ "error": "Title is required", "statusCode": 400 }
```

Health:
```json
{ "status": "ok", "timestamp": "2026-04-09T12:00:00.000Z" }
```

**Data Formats:**
- Dates: ISO 8601 strings in JSON (`"2026-04-09T12:00:00.000Z"`)
- Booleans: `true`/`false` in JSON, `0`/`1` in SQLite
- Null: explicit `null` in JSON, never `undefined` in API responses
- IDs: UUID v7 string format

### Communication Patterns

**State Management (TanStack Query):**
- Query keys: array format with namespace (`['todos']`, `['todos', id]`)
- Mutation callbacks: `onMutate` for optimistic update, `onError` for rollback, `onSettled` for refetch
- No global client state store -- all server state via TanStack Query
- No persisted query cache -- fresh fetch on mount

**ARIA Announcements:**
- Single `aria-live="polite"` region for status announcements
- Messages: past tense, factual ("Task created", "Task completed", "Task deleted", "Failed to save task")

### Process Patterns

**Error Handling (Backend):**
1. Route handlers throw or call `next(error)`
2. Centralized error middleware catches all
3. Known errors (validation, not found) → appropriate 4xx + error message
4. Unknown errors → 500 + generic "Internal server error" (no stack trace in production)
5. All errors logged via Pino before response

**Error Handling (Frontend):**
1. Page-level: TanStack Query `isError` state → `ErrorState` component with retry button
2. Mutation-level: `onError` callback → in-place failure indicator on the affected task
3. Undo failure: silent retry once, then show error toast
4. No `try/catch` in components -- TanStack Query handles error state

**Loading States:**
1. Initial page load: `LoadingState` component (skeleton or spinner)
2. Mutation in progress: no loading indicator (optimistic update means UI already reflects intended state)
3. Retry in progress: subtle indicator on the affected item

**Validation Flow:**
1. Frontend: validate on submit (title length, non-empty after trim). Prevent submission if invalid. Show inline error.
2. Backend: validate via Zod middleware. Reject with 400 + error message. Frontend validation is UX convenience, backend validation is authoritative.

### Enforcement Guidelines

**All AI Agents MUST:**
- Follow the naming conventions above exactly -- no variations
- Place tests co-located with source files, not in separate `__tests__` directories
- Use the flat error response shape `{ error, statusCode }` -- no nested objects
- Use TanStack Query for all server state -- no `useState` for data fetched from the API
- Import React components directly, never through barrel `index.ts` files
- Use `camelCase` for all JSON fields in API requests and responses

### Pattern Examples

**Good:**
```typescript
// backend/src/routes/todos.ts
router.post('/api/todos', validateBody(createTodoSchema), async (req, res, next) => { ... });

// backend/src/repository/todoRepository.ts
export interface TodoRepository {
  create(title: string): Promise<Todo>;
  findAll(): Promise<Todo[]>;
  update(id: string, data: Partial<Todo>): Promise<Todo | null>;
  remove(id: string): Promise<boolean>;
}
```

**Anti-Patterns (Do Not):**
```typescript
// DON'T: PascalCase or snake_case in JSON responses
{ "Title": "...", "created_at": "..." }

// DON'T: Wrap success responses in envelope
{ "data": { "id": "..." }, "success": true }

// DON'T: Use useState for server data
const [todos, setTodos] = useState([]);

// DON'T: Put tests in separate __tests__ directory
backend/__tests__/todoRepository.test.ts
```

## Project Structure & Boundaries

### Complete Project Directory Structure

```
noma/
├── README.md
├── docker-compose.yml
├── .gitignore
├── .env.example
│
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   ├── Dockerfile
│   ├── src/
│   │   ├── server.ts                          # Entry point: listen, graceful shutdown
│   │   ├── app.ts                             # Express app setup: middleware chain, route mounting
│   │   ├── config.ts                          # Environment variable loading and validation
│   │   ├── routes/
│   │   │   ├── todos.ts                       # CRUD route handlers for /api/todos
│   │   │   ├── todos.test.ts                  # Integration tests for todo routes
│   │   │   ├── health.ts                      # GET /api/health handler
│   │   │   └── health.test.ts                 # Health endpoint tests
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts                # Centralized (err, req, res, next) handler
│   │   │   ├── errorHandler.test.ts
│   │   │   ├── validateBody.ts                # Zod-based request body validation middleware
│   │   │   └── validateBody.test.ts
│   │   ├── repository/
│   │   │   ├── todoRepository.ts              # TodoRepository interface
│   │   │   ├── sqliteTodoRepository.ts        # SQLite implementation via Drizzle
│   │   │   └── sqliteTodoRepository.test.ts   # Repository unit tests (in-memory SQLite)
│   │   ├── db/
│   │   │   ├── schema.ts                      # Drizzle schema definition (todos table)
│   │   │   ├── connection.ts                  # Database connection setup
│   │   │   ├── migrate.ts                     # Migration runner
│   │   │   └── migrations/                    # Generated SQL migration files
│   │   ├── schemas/
│   │   │   └── todoSchemas.ts                 # Zod validation schemas (createTodoSchema, updateTodoSchema)
│   │   └── types/
│   │       └── todo.ts                        # Todo type, CreateTodoRequest, ApiError types
│   └── __test-utils__/
│       └── testDb.ts                          # In-memory SQLite setup for tests
│
├── frontend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── vitest.config.ts
│   ├── Dockerfile
│   ├── index.html                             # SPA entry point (no inline scripts)
│   ├── public/
│   │   └── favicon.svg
│   └── src/
│       ├── main.tsx                            # React DOM render entry point
│       ├── App.tsx                             # Root component: QueryClientProvider + layout
│       ├── App.module.css                      # Root layout styles
│       ├── api/
│       │   ├── todoApi.ts                      # Fetch wrapper: getTodos, createTodo, updateTodo, deleteTodo
│       │   └── todoApi.test.ts                 # API client unit tests (mocked fetch)
│       ├── hooks/
│       │   ├── useTodos.ts                     # TanStack Query hooks: useQuery + useMutation wrappers
│       │   └── useTodos.test.ts
│       ├── components/
│       │   ├── TaskInput.tsx                   # New task input form
│       │   ├── TaskInput.module.css
│       │   ├── TaskInput.test.tsx
│       │   ├── TaskList.tsx                    # Task list container
│       │   ├── TaskList.module.css
│       │   ├── TaskList.test.tsx
│       │   ├── TaskItem.tsx                    # Individual task row (checkbox, title, delete)
│       │   ├── TaskItem.module.css
│       │   ├── TaskItem.test.tsx
│       │   ├── EmptyState.tsx                  # Illustrated empty state
│       │   ├── EmptyState.module.css
│       │   ├── EmptyState.test.tsx
│       │   ├── LoadingState.tsx                # Loading skeleton/spinner
│       │   ├── LoadingState.module.css
│       │   ├── ErrorState.tsx                  # Page-level error with retry
│       │   ├── ErrorState.module.css
│       │   ├── ErrorState.test.tsx
│       │   ├── UndoToast.tsx                   # Deletion undo toast
│       │   ├── UndoToast.module.css
│       │   ├── UndoToast.test.tsx
│       │   └── LiveAnnouncer.tsx               # ARIA live region for screen reader announcements
│       ├── types/
│       │   └── todo.ts                         # Frontend Todo type (mirrors backend)
│       └── __test-utils__/
│           ├── renderWithProviders.tsx          # Test render wrapper with QueryClientProvider
│           └── handlers.ts                     # MSW or fetch mock handlers
│
└── e2e/
    ├── package.json
    ├── playwright.config.ts
    ├── tests/
    │   ├── task-crud.spec.ts                   # Create, complete, delete flow
    │   ├── task-list.spec.ts                   # List display, ordering, visual hierarchy
    │   ├── error-recovery.spec.ts              # Error states, retry, optimistic failure
    │   ├── empty-state.spec.ts                 # Empty state, first task creation
    │   └── accessibility.spec.ts               # Keyboard navigation, ARIA, axe-core scan
    └── fixtures/
        └── todo.ts                             # Reusable test data factories
```

### Architectural Boundaries

**API Boundary:**
```
Browser / curl / scripts
        │
        ▼
  Express Router (/api/*)
        │
  ┌─────┴──────┐
  │ Middleware  │  helmet, cors, express.json, validateBody
  └─────┬──────┘
        │
  ┌─────┴──────┐
  │   Routes   │  todos.ts, health.ts
  └─────┬──────┘
        │
  ┌─────┴──────┐
  │ Repository │  TodoRepository interface
  └─────┬──────┘
        │
  ┌─────┴──────┐
  │  Drizzle   │  Schema + better-sqlite3 driver
  └─────┬──────┘
        │
     SQLite DB
```

**Component Boundary (Frontend):**
```
App
├── TaskInput          → useTodos().createMutation
├── TaskList
│   └── TaskItem[]     → useTodos().toggleMutation, useTodos().deleteMutation
├── EmptyState         → shown when todos.length === 0
├── LoadingState       → shown when query.isLoading
├── ErrorState         → shown when query.isError
├── UndoToast          → shown after delete, auto-dismiss
└── LiveAnnouncer      → ARIA live region, receives announcements from mutations
```

**Data Flow:**
1. `App` mounts → `useTodos()` fires `useQuery(['todos'])` → `todoApi.getTodos()` → `GET /api/todos`
2. User creates task → `TaskInput` calls `createMutation.mutate()` → optimistic insert into cache → `POST /api/todos` → on success: cache updated with server response; on error: rollback + show failure indicator
3. User toggles task → `TaskItem` calls `toggleMutation.mutate()` → optimistic toggle in cache → `PATCH /api/todos/:id` → confirm or rollback
4. User deletes task → `TaskItem` calls `deleteMutation.mutate()` → optimistic remove from cache → `DELETE /api/todos/:id` → show UndoToast → if undo: `createMutation.mutate()` with original task data; if no undo: complete

### Requirements to Structure Mapping

| FR Category | Directory / Files |
|-------------|------------------|
| Task Management (FR1-7) | `backend/src/routes/todos.ts`, `frontend/src/hooks/useTodos.ts`, `frontend/src/components/TaskItem.tsx`, `frontend/src/components/UndoToast.tsx` |
| Task Display (FR8-10) | `frontend/src/components/TaskList.tsx`, `frontend/src/components/TaskItem.tsx` |
| Data Persistence (FR11-13) | `backend/src/repository/`, `backend/src/db/` |
| Application States (FR14-18) | `frontend/src/components/EmptyState.tsx`, `LoadingState.tsx`, `ErrorState.tsx`, `TaskItem.tsx` (failure indicator) |
| Input Validation (FR19-21) | `backend/src/schemas/todoSchemas.ts`, `backend/src/middleware/validateBody.ts`, `frontend/src/components/TaskInput.tsx` |
| REST API (FR22-28) | `backend/src/routes/todos.ts`, `backend/src/routes/health.ts`, `backend/src/middleware/errorHandler.ts` |
| Responsive Design (FR29-31) | CSS Modules across all components |
| Accessibility (FR32-35) | All components (semantic HTML), `frontend/src/components/LiveAnnouncer.tsx` |
| Deployment (FR36-38) | `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `.env.example` |

### Development Workflow

**Development:**
- `cd backend && npm run dev` → tsx watch mode on port 3001
- `cd frontend && npm run dev` → Vite dev server on port 5173 (proxies `/api` to 3001)
- Frontend Vite config includes proxy: `/api` → `http://localhost:3001`

**Testing:**
- `cd backend && npx vitest` → backend unit + integration tests
- `cd frontend && npx vitest` → frontend component + hook tests
- `cd e2e && npx playwright test` → E2E against production build

**Production (Docker Compose):**
- `docker-compose up` builds both images, starts backend container
- Backend serves frontend static build via `express.static`
- SQLite persisted to Docker volume at `/data/noma.db`

## Architecture Validation Results

### Coherence Validation

**Decision Compatibility:** All technology choices are compatible. Express + Drizzle ORM + better-sqlite3 is a well-established combination. React + Vite + TanStack Query is a standard modern frontend stack. TypeScript strict mode works identically in both packages. No version conflicts.

**Pattern Consistency:** Naming conventions (`camelCase` JSON, `PascalCase` components, co-located tests) are internally consistent. The flat error shape matches TanStack Query `onError` callback expectations. Zod schemas provide TypeScript type inference, reinforcing NFR19.

**Structure Alignment:** Project tree maps cleanly to the layered architecture (routes → repository → database). Component boundaries match data flow (each component consumes specific TanStack Query hooks). No orphaned directories or unclear ownership.

### Requirements Coverage

All 38 functional requirements and 21 non-functional requirements have explicit architectural support. No gaps found.

**FR Coverage Summary:**
- Task Management (FR1-7): Routes + Repository + TanStack Query mutations + UndoToast
- Task Display (FR8-10): TaskList + TaskItem + CSS Modules + server-side ORDER BY
- Data Persistence (FR11-13): SQLite + Docker volume + single repository path
- Application States (FR14-18): EmptyState, LoadingState, ErrorState + TanStack Query onError
- Input Validation (FR19-21): Zod schemas (backend) + TaskInput (frontend)
- REST API (FR22-28): Express routes + error middleware + consistent JSON
- Responsive Design (FR29-31): CSS Modules + responsive breakpoints
- Accessibility (FR32-35): Semantic HTML + LiveAnnouncer + keyboard navigation
- Deployment (FR36-38): docker-compose.yml + Dockerfile + health endpoint + env vars

**NFR Coverage Summary:**
- Performance (NFR1-5): Express sufficient at scale, TanStack Query optimistic updates, Vite tree-shaking, content-hashed assets
- Security (NFR6-10): Drizzle parameterized queries, React auto-escaping, helmet, Zod validation, no third-party scripts
- Reliability (NFR11-16): Docker volumes, SQLite WAL mode, TanStack Query state convergence, visible failure states
- Maintainability (NFR17-21): Vitest co-located tests, 5 Playwright specs, TypeScript strict, repository abstraction, docker-compose up

### Implementation Note

Enable SQLite WAL mode in `backend/src/db/connection.ts` via `PRAGMA journal_mode=WAL` to support concurrent reads from multiple browser sessions (NFR12).

### Architecture Completeness Checklist

- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped
- [x] Critical decisions documented with rationale
- [x] Technology stack fully specified
- [x] Integration patterns defined
- [x] Performance considerations addressed
- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified
- [x] Process patterns documented
- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete
- [x] All 38 FRs covered
- [x] All 21 NFRs covered

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION

**Confidence Level:** High

**Key Strengths:**
- Every FR and NFR traceable to specific files and architectural decisions
- Repository abstraction enables future database migration without application logic changes
- TanStack Query handles optimistic state convergence with minimal custom code
- Single-origin production deployment eliminates CORS complexity
- Co-located test structure ensures test coverage stays discoverable

**First Implementation Priority:**
Project scaffolding -- run initialization commands from Starter Template section, configure TypeScript strict mode, set up Vitest configs, create docker-compose.yml skeleton.
