---
stepsCompleted:
  - step-01-validate-prerequisites
  - step-02-design-epics
  - step-03-create-stories
  - step-04-final-validation
status: 'complete'
completedAt: '2026-04-09'
inputDocuments:
  - prd.md
  - architecture.md
---

# Noma - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for Noma, decomposing the requirements from the PRD and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

- FR1: Users can create a new task by entering a text title (1-256 characters, non-empty)
- FR2: Users can view all tasks in a single list with active tasks visually distinct from completed tasks
- FR3: Users can mark a task as completed by toggling its completion status
- FR4: Users can mark a completed task as active by toggling its completion status back
- FR5: Users can delete a task from the list
- FR6: Users can undo a task deletion within a brief time window after the action
- FR7: Users can see the total count of active (incomplete) tasks
- FR8: Users can see their tasks organized with active tasks visually prominent and completed tasks visually demoted
- FR9: Users can see tasks ordered by creation time (newest first)
- FR10: Users can see each task's title and completion status at a glance
- FR11: Users' tasks persist across browser refreshes within the same deployment
- FR12: Users' tasks persist across server restarts within the same deployment
- FR13: Tasks created via the API are identical in storage and display to tasks created via the UI
- FR14: Users see an intentional empty state when no tasks exist, encouraging first task creation
- FR15: Users see a loading indicator while tasks are being fetched from the server
- FR16: Users see a page-level error message with a retry action when the server is unreachable
- FR17: Users see an in-place failure indicator with retry when a task save (create, complete, delete) fails after an optimistic update
- FR18: Users' unsaved task input is preserved locally when a save operation fails, allowing retry without re-entry
- FR19: The system rejects task creation with an empty title and communicates the requirement to the user
- FR20: The system rejects task creation with a title exceeding 256 characters and communicates the constraint to the user
- FR21: The system trims leading and trailing whitespace from task titles before saving
- FR22: API consumers can create a task via POST /api/todos with a JSON body containing title
- FR23: API consumers can retrieve all tasks via GET /api/todos
- FR24: API consumers can update a task's completion status via PATCH /api/todos/:id
- FR25: API consumers can delete a task via DELETE /api/todos/:id
- FR26: API consumers can check application health via GET /api/health
- FR27: The API returns consistent JSON error responses with an error message and HTTP status code for all failure cases
- FR28: The API returns appropriate HTTP status codes (201 Created, 200 OK, 204 No Content, 400 Bad Request, 404 Not Found, 500 Internal Server Error)
- FR29: Users can perform all core actions (create, view, complete, delete) on mobile viewports (320px width minimum)
- FR30: Users can perform all core actions on desktop viewports (up to 1440px+ width)
- FR31: Primary actions (task input, complete/delete controls) maintain consistent placement across all viewport sizes
- FR32: Users can perform all core actions (create, view, complete, delete, undo) using keyboard alone
- FR33: Users navigating via screen reader receive announcements when tasks are created, completed, deleted, or when errors occur
- FR34: Users navigating via screen reader can understand the empty, loading, and error states
- FR35: Visual completion indicators do not rely solely on color to communicate status
- FR36: Operators can start the full application stack (frontend + backend + storage) via a single docker-compose up command
- FR37: The application reports container health status via health check endpoints
- FR38: Operators can configure the application for development and test environments via environment variables

### NonFunctional Requirements

- NFR1: Core API endpoints respond in under 150ms at p95 under expected v1 load, measured against a production build
- NFR2: UI interactions reflect state changes in under 200ms at p95 via optimistic updates
- NFR3: First Contentful Paint under 1.5s and Largest Contentful Paint under 2.5s
- NFR4: Initial-load JavaScript bundle remains under 200KB gzipped
- NFR5: Static assets use content-hashed filenames with immutable cache headers
- NFR6: All request data is validated server-side and persisted using parameterized database operations
- NFR7: All API responses set appropriate security headers (CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy)
- NFR8: The API validates and rejects malformed request bodies with 400-level responses, no stack traces exposed
- NFR9: The application is designed for local/LAN deployment only in v1
- NFR10: No third-party scripts, analytics, or telemetry
- NFR11: Data persists across application restarts via Docker volume mounts
- NFR12: The storage layer supports one user from multiple browser sessions plus API writes without corruption
- NFR13: Every optimistic UI action has a defined and visible failure state
- NFR14: GET /api/health returns within 1 second and reflects process + storage reachability
- NFR15: Todo records must always remain in a valid state (id, non-empty title, boolean completed, valid timestamps)
- NFR16: After server response or page reload, UI reflects persisted canonical state without duplicates
- NFR17: Minimum 70% meaningful automated test coverage via unit and integration tests
- NFR18: Minimum 5 Playwright E2E tests covering core user journeys, all passing against production build
- NFR19: Consistent TypeScript throughout frontend and backend with strict type checking
- NFR20: Storage layer abstracted behind a repository interface for future migration
- NFR21: Developer can start full stack with docker-compose up and run tests through documented commands

### Additional Requirements

- Starter template: Vite react-ts for frontend, manual Express + TypeScript for backend
- Database: Drizzle ORM + better-sqlite3, WAL mode enabled, UUID v7 IDs generated server-side
- State management: TanStack Query with optimistic mutations, onMutate/onError/onSettled pattern
- Styling: CSS Modules co-located with components
- Validation: Zod schemas on backend, Fastify-style validateBody middleware for Express
- Security: helmet middleware for CSP and security headers
- Logging: Pino standalone (structured JSON in production, pretty in dev)
- Deletion strategy: Client-side undo (DELETE is permanent on server, client re-creates via POST on undo)
- Production serving: express.static serves frontend build from backend
- Docker: Multi-stage builds, non-root user, health checks, volume mount at /data/
- Error shape: { "error": "message", "statusCode": 400 } flat format
- API responses: No envelope for success, 204 No Content for DELETE

### UX Design Requirements

No UX Design document exists. UX requirements are embedded in the PRD user journeys and functional requirements.

### FR Coverage Map

- FR1: Epic 2 (API create) + Epic 3 (UI create)
- FR2: Epic 3 - Task list with visual distinction
- FR3: Epic 2 (API toggle) + Epic 3 (UI toggle)
- FR4: Epic 2 (API toggle back) + Epic 3 (UI toggle back)
- FR5: Epic 2 (API delete) + Epic 4 (UI delete with undo)
- FR6: Epic 4 - Undo deletion
- FR7: Epic 3 - Active task count
- FR8: Epic 3 - Active/completed visual hierarchy
- FR9: Epic 3 - Creation time ordering
- FR10: Epic 3 - Title and status at a glance
- FR11: Epic 2 - Persist across browser refresh
- FR12: Epic 2 - Persist across server restart
- FR13: Epic 2 - API/UI task parity
- FR14: Epic 4 - Empty state
- FR15: Epic 4 - Loading state
- FR16: Epic 4 - Page-level error with retry
- FR17: Epic 4 - In-place failure indicator
- FR18: Epic 4 - Preserved input on failure
- FR19: Epic 2 - Reject empty title
- FR20: Epic 2 - Reject title > 256 chars
- FR21: Epic 2 - Trim whitespace
- FR22: Epic 2 - POST /api/todos
- FR23: Epic 2 - GET /api/todos
- FR24: Epic 2 - PATCH /api/todos/:id
- FR25: Epic 2 - DELETE /api/todos/:id
- FR26: Epic 1 - GET /api/health
- FR27: Epic 2 - Consistent error responses
- FR28: Epic 2 - Appropriate HTTP status codes
- FR29: Epic 3 - Mobile viewport
- FR30: Epic 3 - Desktop viewport
- FR31: Epic 3 - Consistent action placement
- FR32: Epic 5 - Keyboard navigation
- FR33: Epic 5 - Screen reader announcements
- FR34: Epic 5 - Screen reader state understanding
- FR35: Epic 5 - Non-color completion indicators
- FR36: Epic 1 (dev) + Epic 6 (production)
- FR37: Epic 1 (dev) + Epic 6 (production)
- FR38: Epic 1 (dev) + Epic 6 (production)

## Epic List

### Epic 1: Project Foundation & Core Infrastructure
Developers can clone the repo, run docker-compose up, and see a working Express server with health endpoint, database connection, and Vite frontend dev environment ready.
**FRs covered:** FR26, FR36, FR37, FR38

### Epic 2: Task CRUD via API
API consumers can create, retrieve, update, and delete tasks through the REST API with proper validation, error handling, and persistent storage.
**FRs covered:** FR1, FR3, FR4, FR5, FR11, FR12, FR13, FR19, FR20, FR21, FR22, FR23, FR24, FR25, FR27, FR28

### Epic 3: Task List UI & Core Interactions
Users can view their task list, create new tasks, toggle completion, and see visual distinction between active and completed tasks with optimistic updates and responsive layout.
**FRs covered:** FR1, FR2, FR3, FR4, FR7, FR8, FR9, FR10, FR29, FR30, FR31

### Epic 4: Delete, Undo & Error Recovery
Users can delete tasks with an undo safety net, and all interactions handle errors gracefully with visible failure states, retry affordances, and preserved input.
**FRs covered:** FR5, FR6, FR14, FR15, FR16, FR17, FR18

### Epic 5: Accessibility & Screen Reader Support
Users with disabilities can perform all core actions via keyboard alone, and screen reader users receive appropriate announcements for all state changes.
**FRs covered:** FR32, FR33, FR34, FR35

### Epic 6: Production Deployment & E2E Testing
The application runs as a production Docker Compose stack with proper health checks, security headers, and a comprehensive E2E test suite validates all user journeys.
**FRs covered:** FR36, FR37, FR38 (production hardening)
**NFRs covered:** NFR1-21 (all non-functional requirements verified)

## Epic 1: Project Foundation & Core Infrastructure

Developers can clone the repo, run docker-compose up, and see a working Express server with health endpoint, database connection, and Vite frontend dev environment ready.

### Story 1.1: Project Scaffolding & TypeScript Configuration

As a developer,
I want to initialize the monorepo with frontend and backend packages and TypeScript strict mode,
So that I have a working development environment with type safety.

**Acceptance Criteria:**

**Given** the repository is cloned
**When** I run `npm install` in both `frontend/` and `backend/`
**Then** both packages install without errors
**And** TypeScript strict mode is enabled in both `tsconfig.json` files
**And** the frontend starts via `npm run dev` (Vite on port 5173)
**And** the backend starts via `npm run dev` (tsx watch on port 3001)
**And** `.env.example` exists at project root with `PORT`, `DATABASE_PATH`, `NODE_ENV`, `CORS_ORIGIN`

### Story 1.2: Database Connection & Schema

As a developer,
I want SQLite connected via Drizzle ORM with the todos table schema and WAL mode,
So that the storage layer is ready for the API to use.

**Acceptance Criteria:**

**Given** the backend is running
**When** the server starts
**Then** SQLite database is created at the path specified by `DATABASE_PATH` env var (default `/data/noma.db`)
**And** WAL mode is enabled via `PRAGMA journal_mode=WAL`
**And** the `todos` table exists with columns: `id` (text, UUID v7, PK), `title` (text, not null), `completed` (integer, default 0), `created_at` (text, ISO 8601), `updated_at` (text, ISO 8601)
**And** the Drizzle schema is defined in `backend/src/db/schema.ts`
**And** the TodoRepository interface is defined in `backend/src/repository/todoRepository.ts`
**And** the SqliteTodoRepository implementation is defined in `backend/src/repository/sqliteTodoRepository.ts`
**And** unit tests pass for the repository using an in-memory SQLite database

### Story 1.3: Health Endpoint & Express Server Setup

As a developer,
I want the Express server configured with middleware and a working health endpoint,
So that the API is ready for route development and Docker health checks work.

**Acceptance Criteria:**

**Given** the backend is running
**When** I send `GET /api/health`
**Then** I receive a 200 response with `{ "status": "ok", "timestamp": "..." }` within 1 second
**And** the response confirms the database is reachable
**And** `helmet` is configured with strict CSP (no `unsafe-inline` for scripts)
**And** `express.json({ limit: '64kb' })` is configured
**And** CORS is enabled only when `NODE_ENV=development`
**And** Pino logger is initialized (JSON in production, pretty in dev)
**And** centralized error handling middleware returns `{ "error": "message", "statusCode": N }` and strips stack traces in production
**And** integration tests pass for the health endpoint

### Story 1.4: Docker Compose Development Stack

As a developer,
I want to run `docker-compose up` and have the full application stack start with health checks,
So that I can develop and test in a containerized environment identical to production.

**Acceptance Criteria:**

**Given** Docker and Docker Compose are installed
**When** I run `docker-compose up`
**Then** the backend container starts, passes health check, and serves on port 3001
**And** the frontend build is served by the backend via `express.static`
**And** SQLite database persists to a Docker volume at `/data/`
**And** containers use multi-stage builds with non-root users
**And** `Dockerfile` exists for both `frontend/` and `backend/`
**And** container health checks use `GET /api/health`
**And** environment variables are configurable via `docker-compose.yml`

## Epic 2: Task CRUD via API

API consumers can create, retrieve, update, and delete tasks through the REST API with proper validation, error handling, and persistent storage.

### Story 2.1: Create Task API Endpoint

As an API consumer,
I want to create a task via `POST /api/todos`,
So that I can add new tasks programmatically.

**Acceptance Criteria:**

**Given** the API is running
**When** I send `POST /api/todos` with `{ "title": "Buy groceries" }`
**Then** I receive 201 Created with the full task object including server-generated `id` (UUID v7), `completed: false`, `createdAt`, and `updatedAt`
**And** the task is persisted in the database

**Given** I send `POST /api/todos` with `{ "title": "" }`
**When** the request is processed
**Then** I receive 400 Bad Request with `{ "error": "Title is required", "statusCode": 400 }`

**Given** I send `POST /api/todos` with a title exceeding 256 characters
**When** the request is processed
**Then** I receive 400 Bad Request with an appropriate error message

**Given** I send `POST /api/todos` with `{ "title": "  Buy groceries  " }`
**When** the request is processed
**Then** the title is trimmed to `"Buy groceries"` before saving

**And** Zod validation schema is defined in `backend/src/schemas/todoSchemas.ts`
**And** `validateBody` middleware is used on the route
**And** integration tests cover all success and error cases

### Story 2.2: Retrieve Tasks API Endpoint

As an API consumer,
I want to retrieve all tasks via `GET /api/todos`,
So that I can view the current task list.

**Acceptance Criteria:**

**Given** the database contains tasks
**When** I send `GET /api/todos`
**Then** I receive 200 OK with a JSON array of all tasks
**And** tasks are ordered by `createdAt` descending (newest first)
**And** each task includes `id`, `title`, `completed`, `createdAt`, `updatedAt`

**Given** the database is empty
**When** I send `GET /api/todos`
**Then** I receive 200 OK with an empty array `[]`

**And** integration tests cover both cases

### Story 2.3: Update Task Completion API Endpoint

As an API consumer,
I want to toggle a task's completion status via `PATCH /api/todos/:id`,
So that I can mark tasks as completed or reactivate them.

**Acceptance Criteria:**

**Given** a task exists with `id: "abc"` and `completed: false`
**When** I send `PATCH /api/todos/abc` with `{ "completed": true }`
**Then** I receive 200 OK with the updated task object
**And** `updatedAt` is refreshed to the current timestamp

**Given** a task exists with `completed: true`
**When** I send `PATCH /api/todos/:id` with `{ "completed": false }`
**Then** I receive 200 OK with the task toggled back to active

**Given** no task exists with the given id
**When** I send `PATCH /api/todos/:id`
**Then** I receive 404 Not Found with `{ "error": "Todo not found", "statusCode": 404 }`

**And** Zod validation schema validates the request body
**And** integration tests cover success, toggle back, and not-found cases

### Story 2.4: Delete Task API Endpoint

As an API consumer,
I want to delete a task via `DELETE /api/todos/:id`,
So that I can remove tasks I no longer need.

**Acceptance Criteria:**

**Given** a task exists with `id: "abc"`
**When** I send `DELETE /api/todos/abc`
**Then** I receive 204 No Content with an empty body
**And** the task is permanently removed from the database

**Given** no task exists with the given id
**When** I send `DELETE /api/todos/:id`
**Then** I receive 404 Not Found with appropriate error message

**And** integration tests cover success and not-found cases
**And** tasks created via API and UI are stored identically (FR13 verified by tests)

## Epic 3: Task List UI & Core Interactions

Users can view their task list, create new tasks, toggle completion, and see visual distinction between active and completed tasks with optimistic updates and responsive layout.

### Story 3.1: Task List Display

As a user,
I want to see all my tasks in a single list with active tasks visually prominent and completed tasks visually demoted,
So that I can immediately understand what needs doing at a glance.

**Acceptance Criteria:**

**Given** the app loads with existing tasks
**When** the task list renders
**Then** active tasks appear visually prominent (normal text weight and color)
**And** completed tasks appear visually demoted (strikethrough + muted styling)
**And** tasks are ordered by creation time, newest first
**And** each task shows its title and completion status at a glance
**And** the total count of active (incomplete) tasks is displayed
**And** TanStack Query fetches tasks via `GET /api/todos`
**And** the layout works on mobile (320px) and desktop (1440px+)
**And** primary actions maintain consistent placement across viewport sizes
**And** component tests verify rendering with mock data

### Story 3.2: Task Creation with Optimistic UI

As a user,
I want to type a task title and press Enter to add it instantly,
So that capturing a task feels immediate and frictionless.

**Acceptance Criteria:**

**Given** the app is loaded
**When** I type "Buy groceries" in the task input and press Enter
**Then** the task appears in the list immediately (optimistic update before server response)
**And** the input field is cleared
**And** the server confirms the creation via `POST /api/todos`
**And** the task in the list updates with the server-generated `id` and timestamps

**Given** I type "   " (only whitespace) and press Enter
**When** the input is validated
**Then** the submission is prevented and an inline validation error is shown

**Given** I type a title exceeding 256 characters
**When** the input is validated
**Then** the submission is prevented and the character limit is communicated

**And** TanStack Query `useMutation` handles the optimistic insert with `onMutate`/`onError`/`onSettled`
**And** component tests verify the TaskInput behavior

### Story 3.3: Task Completion Toggle with Optimistic UI

As a user,
I want to click a checkbox to toggle a task's completion status instantly,
So that checking off tasks feels satisfying and immediate.

**Acceptance Criteria:**

**Given** an active task is displayed
**When** I click/tap the completion checkbox
**Then** the task immediately shifts to completed visual style (strikethrough + muted)
**And** the active count decrements
**And** the server confirms via `PATCH /api/todos/:id` with `{ "completed": true }`

**Given** a completed task is displayed
**When** I click/tap the completion checkbox
**Then** the task immediately shifts back to active visual style
**And** the active count increments
**And** the server confirms via `PATCH /api/todos/:id` with `{ "completed": false }`

**And** TanStack Query handles optimistic toggle with rollback on error
**And** component tests verify TaskItem toggle behavior

## Epic 4: Delete, Undo & Error Recovery

Users can delete tasks with an undo safety net, and all interactions handle errors gracefully with visible failure states, retry affordances, and preserved input.

### Story 4.1: Task Deletion with Undo Toast

As a user,
I want to delete a task and see a brief undo option,
So that I can remove tasks confidently without fear of accidental loss.

**Acceptance Criteria:**

**Given** a task is displayed
**When** I click/tap the delete button
**Then** the task is removed from the list immediately (optimistic)
**And** a toast appears: "Task deleted. Undo." with auto-dismiss after ~5 seconds
**And** the server confirms via `DELETE /api/todos/:id` (204 No Content)

**Given** the undo toast is visible
**When** I click "Undo"
**Then** the task is re-created via `POST /api/todos` with the original title
**And** the task reappears in the list
**And** the toast dismisses

**Given** the undo toast is visible
**When** I do nothing and the toast auto-dismisses
**Then** the deletion is final and the toast fades away

**And** component tests verify delete + undo behavior
**And** the UndoToast component is implemented with auto-dismiss timer

### Story 4.2: Empty, Loading & Error States

As a user,
I want to see intentional states when the app is loading, empty, or encounters an error,
So that I always know what's happening and never see a blank or broken screen.

**Acceptance Criteria:**

**Given** no tasks exist in the database
**When** the app loads
**Then** an intentional empty state is displayed encouraging first task creation (not a blank screen)

**Given** the app is fetching tasks from the server
**When** the request is in progress
**Then** a loading indicator (skeleton or spinner) is displayed

**Given** the backend is unreachable
**When** the app attempts to fetch tasks
**Then** a page-level error message is displayed: "Couldn't load your tasks"
**And** a retry button is available
**And** clicking retry re-fetches tasks

**And** EmptyState, LoadingState, and ErrorState components are implemented
**And** component tests verify each state renders correctly

### Story 4.3: Optimistic Mutation Failure Recovery

As a user,
I want to see clear feedback when a task action fails and be able to retry without losing my input,
So that I trust the app even when things go wrong.

**Acceptance Criteria:**

**Given** I create a task and the server fails to save it
**When** the optimistic update encounters an error
**Then** the task remains in the list with a visible "unsaved" failure indicator
**And** a retry action is available on the failed task
**And** my input is preserved -- I do not need to retype anything

**Given** I toggle a task's completion and the server fails
**When** the optimistic update encounters an error
**Then** the task visually reverts to its previous state
**And** a failure indicator appears on the task

**Given** I delete a task and the server fails
**When** the optimistic delete encounters an error
**Then** the task reappears in the list
**And** a failure indicator communicates the deletion failed

**And** TanStack Query `onError` callbacks handle rollback for each mutation type
**And** component tests verify each failure scenario

## Epic 5: Accessibility & Screen Reader Support

Users with disabilities can perform all core actions via keyboard alone, and screen reader users receive appropriate announcements for all state changes.

### Story 5.1: Keyboard Navigation

As a user who navigates by keyboard,
I want to perform all core actions (create, complete, delete, undo) using keyboard alone,
So that I can use the app without a mouse or touch.

**Acceptance Criteria:**

**Given** the app is loaded
**When** I press Tab
**Then** focus moves through interactive elements in logical order (input → task checkboxes → delete buttons)
**And** visible focus indicators appear on all focused elements

**Given** focus is on the task input
**When** I type and press Enter
**Then** a new task is created (same as mouse/touch)

**Given** focus is on a task checkbox
**When** I press Space or Enter
**Then** the task's completion status toggles

**Given** focus is on a delete button
**When** I press Space or Enter
**Then** the task is deleted and the undo toast appears

**Given** the undo toast is visible
**When** I navigate to it via keyboard
**Then** I can activate the undo action via Enter or Space

**And** all interactive elements use semantic HTML (`<button>`, `<input type="checkbox">`)
**And** visual completion indicators use strikethrough (not color alone) per FR35

### Story 5.2: Screen Reader Announcements & State Communication

As a user navigating via screen reader,
I want to hear announcements when tasks are created, completed, deleted, or when errors occur,
So that I understand what's happening without visual cues.

**Acceptance Criteria:**

**Given** I create a task
**When** the task appears in the list
**Then** the screen reader announces "Task created" via ARIA live region

**Given** I complete a task
**When** the status toggles
**Then** the screen reader announces "Task completed"

**Given** I delete a task
**When** the task is removed
**Then** the screen reader announces "Task deleted"

**Given** a mutation error occurs
**When** the failure indicator appears
**Then** the screen reader announces "Failed to save task"

**Given** the app shows the empty state
**When** a screen reader user navigates to it
**Then** the empty state content is announced (not just visually displayed)

**Given** the app shows the loading or error state
**When** a screen reader user navigates to it
**Then** the state is announced appropriately

**And** the LiveAnnouncer component manages a single `aria-live="polite"` region
**And** announcements use past tense, factual language

## Epic 6: Production Deployment & E2E Testing

The application runs as a production Docker Compose stack with proper health checks, security headers, and a comprehensive E2E test suite validates all user journeys.

### Story 6.1: Production Docker Compose Configuration

As an operator,
I want to run `docker-compose up` and have a production-grade application stack with security headers and persistent storage,
So that the application is deployable and operationally sound for local/LAN use.

**Acceptance Criteria:**

**Given** Docker Compose is configured for production
**When** I run `docker-compose up`
**Then** the backend serves the frontend build via `express.static`
**And** all security headers are set (CSP no unsafe-inline, X-Content-Type-Options, X-Frame-Options, Referrer-Policy)
**And** static assets use content-hashed filenames with immutable cache headers
**And** HTML entry point uses no-cache
**And** SQLite data persists across container recreation via volume mount
**And** containers pass health checks within 60 seconds
**And** no third-party scripts, analytics, or telemetry are present
**And** the README documents the deployment and warns against public internet exposure

### Story 6.2: E2E Test Suite

As a developer,
I want a Playwright test suite covering all core user journeys against the production build,
So that I can verify the application meets its requirements end-to-end.

**Acceptance Criteria:**

**Given** the production build is running via Docker Compose
**When** I run `npx playwright test`
**Then** the following tests pass:

1. **task-crud.spec.ts**: Create a task, verify it appears, complete it, verify visual change, delete it, verify removal
2. **task-list.spec.ts**: Create multiple tasks, verify ordering (newest first), verify active count, verify active/completed visual hierarchy
3. **error-recovery.spec.ts**: Verify loading state, verify error state with retry when server unreachable, verify optimistic failure indicator
4. **empty-state.spec.ts**: Verify empty state on fresh app, create first task, verify empty state disappears
5. **accessibility.spec.ts**: Run axe-core scan with zero critical violations, verify keyboard navigation through all actions, verify color contrast

**And** all 5+ E2E tests pass against the production build
**And** test coverage across unit + integration tests meets 70% minimum
**And** tests are documented and can be run via `cd e2e && npx playwright test`
