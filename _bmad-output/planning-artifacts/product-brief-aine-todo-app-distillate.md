---
title: "Product Brief Distillate: aine-todo-app"
type: llm-distillate
source: "product-brief-aine-todo-app.md"
created: "2026-04-09"
purpose: "Token-efficient context for downstream PRD creation"
---

# Product Brief Distillate: Noma App

## Requirements Hints

- Task model: `{ id, title, completed, createdAt, updatedAt }` -- title is 1-256 chars, non-empty, completed is boolean
- API should support: `POST /api/todos`, `GET /api/todos`, `PATCH /api/todos/:id`, `DELETE /api/todos/:id`
- API must return consistent error response shape (e.g. `{ error: string, statusCode: number }`)
- Health check endpoint required: `GET /api/health`
- Optimistic UI updates -- don't wait for server round-trip to reflect state changes
- Empty state needs illustration/copy, not just blank screen
- Loading state should use skeleton, not spinner
- Error states should include retry mechanism
- Completed tasks visually distinct (strikethrough, muted color, or similar)
- Task ordering: by creation time descending (newest first) unless architecture decides otherwise
- No pagination in v1 -- single list; if performance concern arises with long lists, address in architecture

## Technical Context

- Node.js v24 / npm 11 available on target machine
- Docker 29 / Compose v5 available
- BMAD v6.2.2 installed via npx
- MCP servers available: Playwright, Chrome DevTools, GitHub, Slack
- Likely stack (to be confirmed by Architect): React + Vite + TypeScript (frontend), Node.js + Express + TypeScript (backend), SQLite (persistence)
- Vitest for unit/integration tests, Playwright for E2E
- Monorepo or co-located structure (frontend/ and backend/ directories)
- Docker multi-stage builds with non-root users

## Deployment Assumptions

- v1 is local/LAN only -- no public internet exposure without auth
- Docker Compose is the canonical run method for end users
- Single-node persistence (SQLite or similar) -- no replication, no backup in v1
- Environment configuration via env vars and compose profiles (dev/test)
- Health check endpoints for Docker container health reporting

## Competitive Intelligence

- **Todoist**: Fast capture, NLP, many integrations -- but power-user surface area creates overhead for simple use cases
- **TickTick**: All-in-one (tasks, calendar, habits, Pomodoro) -- cognitive load for simple list users
- **Microsoft To Do**: Free, M365 integration -- multi-step flows for simple actions, cross-ecosystem sync issues
- **Apple Reminders**: Native iOS excellence -- poor cross-platform, no web-first story
- **Google Tasks**: Minimal UI -- tied to Google account, not standalone
- **Market trend (2026)**: "Speed over breadth" -- users favor fewer features and faster interaction over comprehensive tooling
- **Self-hosted niche**: Docker + no-account fits r/selfhosted, NAS communities, privacy-conscious users

## Rejected Ideas (do not re-propose)

- User authentication in v1 -- intentionally excluded to eliminate friction; architecture should support adding later
- Task priorities, deadlines, due dates -- out of v1 scope commitment
- Categories, labels, projects -- out of v1 scope commitment
- Notifications or reminders -- out of v1 scope commitment
- Offline support or sync -- out of v1 scope commitment
- Native mobile apps -- web responsive is sufficient for v1
- AI features (sorting, suggestions) -- counter to simplicity thesis
- Webhook or event system in v1 -- vision item, not v1

## User Scenarios Worth Preserving

- User opens app on phone during commute, adds "Buy groceries," closes browser -- task persists when they open on laptop at home (same network/deployment)
- User has 0 tasks, sees friendly empty state that encourages first task creation
- User checks off 5 of 7 tasks, completed items are visually demoted but still visible
- Server is temporarily down, user sees error state with retry button instead of blank screen
- Developer clones repo, runs `docker-compose up`, has working app in under 2 minutes

## Open Questions for Architecture

- SQLite vs PostgreSQL? (SQLite simpler but single-writer; Postgres more future-proof but adds container)
- Monorepo (single package.json with workspaces) vs separate frontend/backend packages?
- API-first (backend serves API only, frontend is separate SPA) vs SSR approach?
- Task ordering: server-side default sort vs client-side sort toggle?
- Should completed tasks be filterable/hideable in v1 or always shown?

## Scope Signals

- MVP = CRUD + responsive UI + API + persistence + Docker + tests
- "Good enough" bar is high on polish (states, accessibility, test coverage) but narrow on features
- Test coverage target: 70%+ meaningful (application code only, not config/boilerplate)
- Accessibility: WCAG 2.2 AA, automated (axe-core) + manual (keyboard, screen reader)
- Performance: p95 interaction-to-paint < 200ms on localhost
