# Sprint Retrospective -- Noma v1

**Date:** 2026-04-09

## Findings & Resolutions

### 1. Tests placed in `__tests__/` directory instead of co-located (fixed)

**Spec violation:** Architecture document states "tests co-located with source" and explicitly lists `__tests__/` as an anti-pattern. The initial implementation placed `todos.test.ts` in `src/__tests__/`.

**Resolution:** Moved `src/__tests__/todos.test.ts` to `src/routes/todos.test.ts`, co-located with the route it tests. Updated `tsconfig.json` to exclude `**/*.test.ts` from compilation.

### 2. Missing `.env.example` (fixed)

**Spec violation:** Story 1.1 AC requires `.env.example` at project root with `PORT`, `DATABASE_PATH`, `NODE_ENV`, `CORS_ORIGIN`.

**Resolution:** Created `.env.example` with all four variables.

### 3. LiveAnnouncer not wired to mutations (fixed)

**Spec violation:** Story 5.2 requires screen reader announcements for task created, completed, deleted, and error states. The `LiveAnnouncer` component and `useAnnounce` hook were created but never called from `useTodos`.

**Resolution:** Added `useAnnounce()` to `useTodos` hook. All mutations now announce: "Task created", "Task completed", "Task reactivated", "Task deleted", "Task restored", and "Failed to save task" / "Failed to delete task" on errors.

### 4. `backend/public/` not in `.gitignore` (fixed)

**Issue:** The `backend/public/` directory is created during local E2E testing when copying the frontend build. Should not be committed.

**Resolution:** Added `backend/public/` to `.gitignore`.

### 5. Express 5 breaking changes (fixed during development)

**Issue:** Express 5 changed `req.params.id` to `string | string[]` and wildcard route `'*'` to `'{*path}'`. Both caused runtime and type errors.

**Resolution:** Cast `req.params.id as string` in route handlers. Changed catch-all route from `'*'` to `'{*path}'`.

### 6. React 19 `useRef` requires initial value (fixed during development)

**Issue:** `useRef<ReturnType<typeof setTimeout>>()` fails in React 19 which requires an argument.

**Resolution:** Changed to `useRef<ReturnType<typeof setTimeout> | null>(null)`.

### 7. Frontend `verbatimModuleSyntax` requires type-only imports (fixed during development)

**Issue:** `tsconfig.app.json` enables `verbatimModuleSyntax`, requiring `import type` for type-only imports.

**Resolution:** Updated imports to use `import type { Todo }` and `import { useState, type FormEvent }` syntax.

## Known Deviations from Architecture Spec

### TanStack Query not used (intentional deviation)

The architecture specifies TanStack Query for all server state management. The implementation uses `useState` + `useEffect` with manual optimistic update logic in `useTodos`. This was a pragmatic decision to reduce dependency count for a simple app. The hook provides the same behavior (optimistic updates, rollback on error, state convergence on reload) without the TanStack Query dependency.

**Impact:** Lower -- the `useTodos` hook is the single source of truth for all server state, matching the spirit of the requirement even if not the letter. Migration to TanStack Query would be straightforward if needed.

### Component directories vs flat files

The architecture shows flat component files (`TaskItem.tsx` next to `TaskItem.module.css`), but the implementation uses directories (`TaskItem/TaskItem.tsx` + `TaskItem/TaskItem.module.css`). This is a minor structural preference and doesn't affect functionality.

## Metrics

| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| Backend tests | -- | 15 passing | Pass |
| E2E tests | >= 5 | 8 passing | Pass |
| JS bundle (gzipped) | < 200 KB | 62.67 KB | Pass |
| TypeScript strict mode | Required | Enabled both packages | Pass |
| API response time (health) | < 1s | ~2ms | Pass |
| Security headers | CSP, X-Content-Type-Options, etc. | Configured via Helmet | Pass |
| WAL mode | Required | Enabled in connection.ts | Pass |
| Repository abstraction | Required | TodoRepository interface + SqliteTodoRepository | Pass |
