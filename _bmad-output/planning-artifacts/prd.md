---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-02b-vision
  - step-02c-executive-summary
  - step-03-success
  - step-04-journeys
  - step-05-domain
  - step-06-innovation
  - step-07-project-type
  - step-08-scoping
  - step-09-functional
  - step-10-nonfunctional
  - step-11-polish
  - step-12-complete
inputDocuments:
  - product-brief-noma-todo-app.md
  - product-brief-noma-todo-app-distillate.md
workflowType: 'prd'
briefCount: 1
researchCount: 0
brainstormingCount: 0
projectDocsCount: 0
distillateCount: 1
classification:
  projectType: web_app
  domain: general
  complexity: low
  projectContext: greenfield
---

# Product Requirements Document - Noma

**Author:** Cristiano
**Date:** 2026-04-09

## Executive Summary

Noma is a full-stack web application for personal task management built around a single principle: the core loop of capturing, viewing, completing, and removing tasks must feel effortless, immediate, and dependable every time.

The product serves users who have tried multiple productivity tools and found them all too demanding -- not because those tools lack capability, but because their capability creates learning cost, visual noise, and decision fatigue. These users need a place to track what they need to do without being forced to manage the tool itself. Noma answers that need with zero setup, instant capture, obvious status, and total predictability.

The application consists of a responsive single-page web UI backed by a RESTful API with persistent storage. It runs as a containerized stack via Docker Compose, deployed to local or LAN environments. No authentication, no accounts, no cloud dependency -- data stays on infrastructure the user controls. The architecture supports future extension (user accounts, cross-device sync, public API) without requiring a rewrite, but v1 ships only what earns its place in the core loop.

Primary users are overwhelmed simplifiers: people who value clarity over capability and want a tool that gets out of the way. Secondary users are builder-learners: developers using the codebase as a reference implementation for full-stack architecture, spec-driven development, testing strategy, and containerized deployment. When these audiences conflict, end-user simplicity wins.

### What Makes This Special

The differentiator is not minimalism as ideology -- it is low interaction cost backed by trust in restraint. Specifically:

- **Zero friction capture.** One screen, one input, no onboarding. A user adds a task in seconds without learning a workflow or configuring a system.
- **Trust in restraint.** The out-of-scope list is a promise: this product will not evolve into something the user has to manage. Features are excluded not because they're hard to build, but because they would increase interaction cost.
- **Dependable polish.** Loading skeletons, illustrated empty states, inline error recovery, and optimistic updates make the small surface area feel complete and reliable. Anyone can remove features; Noma makes a small product feel trustworthy.
- **Privacy by default.** Self-hosted, no telemetry, no vendor account. Users own their data and their deployment.
- **Scriptable backend.** A documented REST API lets power users automate task workflows without touching the UI.

The decision filter for the team: *does this make the core loop faster, clearer, or more trustworthy?* If not, it does not belong.

## Project Classification

- **Project Type:** Web Application (SPA + REST API)
- **Domain:** General / Personal Productivity
- **Complexity:** Low
- **Project Context:** Greenfield

## Success Criteria

### User Success

- A first-time user adds a task within 10 seconds of opening the app, with no instruction or onboarding.
- A returning user sees their existing tasks immediately on page load -- no login, no loading delay perceptible under normal conditions.
- Completed tasks are visually distinguishable from active tasks at a glance, without requiring interaction.
- Users can perform all four core actions (create, view, complete, delete) using keyboard alone (accessibility).
- The app feels trustworthy: data persists across browser refreshes, tab closures, and server restarts within the same deployment.

### Business Success

- The application ships as a complete, deployable product (not a prototype) -- functional, tested, documented.
- A developer can clone the repo and have a working app running via `docker-compose up` in under 2 minutes.
- The codebase serves as a credible reference implementation demonstrating BMAD-driven spec-to-deployment workflow.
- Zero critical WCAG 2.2 AA violations -- the product is usable by people with disabilities without remediation.

### Technical Success

- API responds to core CRUD requests in under 150ms at p95 on localhost.
- UI interactions use optimistic updates; p95 interaction-to-paint under 200ms on localhost.
- Minimum 70% meaningful test coverage across application code (unit + integration + E2E), excluding config and boilerplate.
- Minimum 5 passing Playwright E2E tests covering all core user journeys.
- Application containers start, pass health checks, and serve traffic via `docker-compose up` without manual intervention.

### Measurable Outcomes

| Outcome | Target | Measurement |
|---------|--------|-------------|
| Task capture speed | < 10s for new user, < 3s for returning user | Manual timing test |
| Interaction responsiveness | p95 interaction-to-paint < 200ms | Lighthouse / Chrome DevTools |
| API latency | p95 < 150ms on localhost | Integration test timing |
| Test coverage | >= 70% application code | Coverage report (Vitest) |
| E2E test pass rate | 5+ tests, 100% pass | Playwright test suite |
| Accessibility | 0 critical WCAG 2.2 AA violations | axe-core automated + manual keyboard check |
| Deployment | Healthy containers in < 60s | `docker-compose up` + health check |

## Product Scope

### MVP - Minimum Viable Product

- Task CRUD: create, read, update completion status, delete
- Task model: id, title (1-256 chars, non-empty), completed (boolean), createdAt, updatedAt
- Single-page responsive web UI (320px to 1440px+)
- Purposeful UI states: loading skeleton, illustrated empty state, inline error with retry
- Completed tasks visually distinct, always visible (no filter/hide in v1)
- RESTful API: `POST/GET /api/todos`, `PATCH/DELETE /api/todos/:id`, `GET /api/health`
- Input validation and consistent error response shape
- Persistent single-node storage across sessions
- Docker Compose deployment (local/LAN)
- Layered test suite: API contract tests, component tests, E2E critical paths

### Growth Features (Post-MVP)

- Optional user accounts for cross-device identity and sync
- Lightweight task prioritization (manual ordering or simple star/flag)
- Public, documented API with versioning
- One-click deploy recipes for common platforms (Coolify, Portainer, etc.)
- Task search or text filter for longer lists

### Vision (Future)

- Read-only RSS/JSON feed of open tasks for automation
- Shared lists with link-based access (no full collaboration)
- Progressive Web App (PWA) with offline support
- Hosted option for users who don't self-host
- Plugin/extension system for community contributions

## User Journeys

The following journeys ground the success criteria in concrete user behavior. Each journey maps to specific functional requirements and validates a distinct aspect of the product promise.

### Journey 1: Sofia Captures and Completes Tasks (Primary User - Success Path)

Sofia is a freelance translator who juggles client deadlines, personal errands, and language study. She has tried Todoist (too many projects and labels), Apple Reminders (ecosystem-locked and surprisingly fiddly for simple lists), and plain Notes apps (no structure -- tasks get buried in paragraphs). She doesn't want a system. She wants a list that behaves like a list.

**Opening Scene.** Monday morning. Sofia opens Noma in her browser. The page loads instantly and shows three tasks from last week. No login prompt, no "what's new" modal, no dashboard. Just her list. Unlike Notes, each task is a distinct, checkable item -- not a line of text she has to parse. Unlike Reminders, there are no due dates she forgot to set, no notification badges she has to dismiss, no "Scheduled" and "Flagged" tabs she never uses.

**Rising Action.** She types "Invoice Müller Group" and presses Enter. The task appears at the top of her list immediately -- she doesn't wait for a server response. She adds two more: "Buy printer ink" and "Review chapter 7 draft." Each takes under three seconds. She doesn't think about categories, priorities, or due dates. The app gives her exactly enough structure to distinguish tasks from noise -- and nothing more.

**Climax.** By Wednesday, Sofia has completed four of six tasks. She clicks each checkbox and sees it shift to a muted, struck-through style -- obviously done, but still visible. She doesn't need to archive, swipe, or decide what to do with completed items. The interface makes active work visually prominent and completed work visually quiet. She glances at the screen and knows what's left in under two seconds.

**Resolution.** Over the next two weeks, Sofia opens the app daily. It never asks her to update anything, never suggests a workflow, never changes its interface. She trusts it the way she trusts a notebook: it's where her list lives, it's always there, and it never demands attention. That trust is the product's core achievement -- earned through restraint, consistency, and the absence of surprise.

### Journey 2: Sofia's Daily Two-Second Check (Primary User - Returning Use Loop)

**Opening Scene.** It's Thursday afternoon. Sofia has eight tasks in Noma -- five active, three completed. She opens the app on her phone between client calls.

**Rising Action.** The page loads and she immediately sees her list. Active tasks are visually prominent; completed tasks are muted below them. She doesn't scroll, filter, or sort. She scans the five active items in a glance. One jumps out: "Call dentist." She taps the checkbox. It fades to complete. She types "Send revised chapter 8" and hits Enter. New task appears. Done.

**Climax.** The entire interaction takes under ten seconds. She didn't decide how to organize anything. She didn't process notifications. She didn't adapt to the tool. The tool adapted to the simplest possible interaction: look, check, add, leave.

**Resolution.** This is the loop that matters most. Not the first-time setup, not the error recovery -- the quiet, repeated moment where the app proves its value by being immediately legible and instantly actionable. If this two-second check ever feels slow, cluttered, or uncertain, the product has failed its core promise.

**Design note:** v1 keeps completed tasks always visible to avoid introducing filter/hide complexity. This is deliberate and tied to preserving glanceability at small list sizes. If real-world usage reveals that growing completed-task lists erode the "instant clarity" promise, a future version may introduce a simple completed-task collapse -- but not filtering, sorting, or archival workflows. The principle remains: the user should never manage the tool.

### Journey 3: Sofia Deletes a Task (Primary User - Deletion Confidence)

**Opening Scene.** Sofia notices a task she added last week: "Research new invoicing tool." She's already decided to stick with her current setup. The task is no longer relevant.

**Rising Action.** She taps the delete action on the task. The task disappears from the list immediately. No confirmation dialog, no archive step, no "are you sure?" -- but a brief undo toast appears at the bottom of the screen: "Task deleted. Undo." She doesn't need to undo, so she ignores it and it fades after a few seconds.

**Resolution.** Deletion feels clean and low-risk. The app doesn't make her second-guess a simple decision, but it provides a safety net that doesn't interrupt flow. This is part of the "just works" experience: every core action -- create, complete, delete -- has the same character. Fast, obvious, recoverable, and never demanding.

### Journey 4: Sofia Encounters an Error (Primary User - Edge Case)

**Opening Scene.** Sofia opens Noma on her phone during a coffee break. The backend server happens to be restarting (she's running it on a home NAS that auto-updates overnight).

**Rising Action.** Instead of a blank screen or a cryptic error, she sees a clear message: "Couldn't load your tasks. Check your connection and try again." A retry button sits below the message. She taps it. The server has finished restarting -- her tasks load normally.

**Climax.** She adds a new task: "Call dentist." She hits Enter, and the task appears in the list immediately (optimistic update). But the network hiccups and the save fails. The task stays in place -- it doesn't vanish or jump -- but it gains a subtle "unsaved" indicator with a retry action. She taps retry, the save succeeds, and the indicator disappears. She didn't lose her input. She didn't have to retype anything. The app was honest about the failure without making her pay for it.

**Resolution.** Sofia's trust holds because failures were transparent, recoverable, and never caused data loss from her perspective. The app didn't pretend nothing happened, and it didn't punish her with lost work. It preserved her task locally, showed her the state clearly, and let her fix it with one tap.

### Journey 5: Marcus Sets Up and Explores the Codebase (Builder-Learner)

Marcus is a junior developer going through the Noma training pathway. He's learning spec-driven development with BMAD and needs to understand how a full-stack app is structured, tested, and deployed.

**Opening Scene.** Marcus clones the Noma repository. He reads the README, which tells him to run `docker-compose up`. He does. Within 90 seconds, the app is running on `localhost:3000`. He opens his browser and sees a working todo app with an empty state illustration inviting him to add his first task.

**Rising Action.** He explores the codebase. The project structure is clear: separate frontend and backend directories, and test directories that mirror the source structure. He reads the architecture document and sees how the PRD mapped to implementation decisions. He runs `npm test` and sees passing unit and integration tests. He opens the Playwright test report and sees E2E tests that cover the exact user journeys described in the PRD.

**Climax.** Marcus modifies a component -- changing the empty state copy. He sees the test that covers the empty state. He updates the test, runs it, and it passes. The feedback loop is tight: change, test, verify. He understands how spec-driven development translates to testable implementation because the code makes that connection visible.

**Resolution.** Marcus submits the project as his training deliverable. The BMAD artifacts in `_bmad-output/` document the journey from PRD to working code. The test suite proves the implementation meets the spec. The Docker deployment proves it's deployable, reproducible, and operationally sound for local/LAN use. He's learned not just how to build an app, but how to build one with a traceable methodology.

### Journey 6: Priya Creates Tasks Programmatically (API Consumer)

Priya is a DevOps engineer who uses Noma for personal task tracking on her home server. She also writes shell scripts to automate parts of her workflow.

**Opening Scene.** Priya wants to automatically add a task whenever one of her monitoring scripts detects an issue. She reads the API documentation and sees the `POST /api/todos` endpoint accepts `{ "title": "..." }`.

**Rising Action.** She writes a one-liner:
```bash
curl -X POST http://nas:3001/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Disk usage >90% on backup-srv"}'
```
The API returns `201 Created` with the full task object including the generated `id` and timestamps. She adds this to her monitoring cron job.

**Climax.** The next morning, Priya opens Noma in her browser. Two tasks were auto-created overnight: a disk space warning and a certificate expiry reminder. They sit alongside her manual tasks -- indistinguishable, because they are just tasks. She's not using "integrations." She's creating tasks programmatically through the same system her browser uses. The API is not a platform strategy; it's another way tasks enter the same simple list.

**Resolution.** Priya's workflow combines manual and automated task capture without configuration, webhook setup, or integration middleware. She uses `GET /api/todos` in another script to generate a daily summary. The app does exactly what she needs and nothing more. The clean API surface reinforces the product thesis: simplicity extends beyond the UI.

### Journey Requirements Summary

| Journey | Capabilities Revealed |
|---------|----------------------|
| Sofia - Success Path | Instant page load, fast task creation (< 3s), optimistic UI updates, visual completion distinction, persistent storage, responsive mobile layout, just-enough-structure positioning |
| Sofia - Daily Loop | Immediate legibility on return, visual hierarchy (active vs completed), sub-10-second interaction cycle, no management overhead |
| Sofia - Deletion | One-action delete, undo toast (time-limited, non-blocking), clean removal without confirmation dialog |
| Sofia - Error Recovery | Error state UI with retry, optimistic update with in-place failure indicator, task preserved locally on save failure, graceful degradation when backend unavailable |
| Marcus - Developer Setup | Docker Compose deployment (< 2 min), clear project structure, README documentation, passing test suite, BMAD artifact traceability |
| Priya - API Consumer | RESTful CRUD API, consistent JSON responses, standard HTTP status codes, API-created and UI-created tasks are identical |

## Web Application Specific Requirements

The following requirements translate the product thesis and user journeys into platform-specific constraints for a web application.

### Project-Type Overview

Noma is a single-page application (SPA) with a separate REST API backend. The frontend renders entirely in the browser and communicates with the backend via HTTP. No server-side rendering, no SEO optimization, no real-time push -- the architecture is deliberately simple to match the product philosophy.

### Browser & Responsive Design

- **Desktop browsers:** Latest two major versions of Chrome, Firefox, Safari, and Edge.
- **Mobile browsers:** Safari on iOS (latest two major iOS versions), Chrome on Android (latest two major versions). Mobile is a primary usage context, not an afterthought.
- **No legacy support:** No IE11, no pre-Chromium Edge, no Android WebView.
- **Responsive breakpoints:** Mobile (320px-767px), Tablet (768px-1023px), Desktop (1024px+).
- **Layout behavior:** Single-column task flow on all sizes. No horizontal scrolling at 320px. Primary actions (add task input, complete/delete controls) maintain consistent placement and reachability across breakpoints. The task list is the entire interface -- no sidebars, drawers, or secondary navigation.
- **Touch targets:** Minimum 44x44px for interactive elements on touch devices (WCAG 2.2 AA target size).
- **No PWA in v1:** No service worker, no install prompt, no offline capability. Standard web app accessed via browser URL.

### Performance Targets

- **First Contentful Paint:** < 1.5s measured against a production build served from the Docker Compose stack over local network.
- **Largest Contentful Paint:** < 2.5s under the same conditions.
- **Interaction-to-paint:** p95 < 200ms for all CRUD operations (optimistic updates), measured via Chrome DevTools Performance panel or Lighthouse against production build.
- **Initial bundle size:** Frontend initial-load JavaScript (app shell) under 200KB gzipped. This target applies to the v1 first-load bundle; code-split chunks or test tooling are excluded.
- **No CDN dependency:** All assets served from the containerized stack. No external font, icon, or script CDN calls.
- **Static asset caching:** Frontend assets use content-hashed filenames and are served with long-lived cache headers (`Cache-Control: max-age=31536000, immutable` for hashed assets). HTML entry point served with `no-cache` to ensure fresh asset references.

### Accessibility

- **Standard:** WCAG 2.2 AA compliance on all core task flows and all UI states (empty, loading, error -- not just CRUD).
- **Keyboard navigation:** All actions (create, complete, delete, undo) achievable via keyboard alone. Logical tab order, visible focus indicators.
- **Semantic HTML first:** Use native HTML elements (`<button>`, `<input>`, `<ul>`, `<li>`, etc.) for their built-in semantics and behavior. ARIA attributes only where semantic elements are insufficient -- not as a substitute for correct element choice.
- **Screen reader:** Status announcements for task creation, completion, deletion, and errors via ARIA live regions. Empty and error states must be announced, not just visually displayed.
- **Color contrast:** Minimum 4.5:1 for normal text, 3:1 for large text. Completion state must not rely solely on color (strikethrough provides secondary signal).
- **Motion:** Respect `prefers-reduced-motion`. Animations are subtle and non-essential.

### Implementation Considerations

- **No SEO:** No `<meta>` tags for search engines, no sitemap, no structured data. The app is not intended to be publicly indexed.
- **No analytics:** No third-party tracking scripts. No telemetry. Privacy by default.
- **CORS:** API must support CORS headers for local development where frontend and backend run on different ports. In production, the application is exposed to the browser as a single origin (via reverse proxy or unified static-asset serving from the backend), eliminating cross-origin requests.
- **Content Security Policy:** Strict CSP with no `unsafe-inline` for scripts. All JavaScript served as hashed or externalized assets only. CSP should also restrict `frame-ancestors`, `object-src`, and `base-uri` to prevent common injection vectors.
- **Testing enforcement:** Browser compatibility verified via spot checks on target browsers. Accessibility validated via automated axe-core scans in E2E tests, plus manual keyboard-only and screen-reader walkthrough. Performance measured against production builds from the Docker Compose stack, not dev server.

## Project Scoping & Phased Development

### MVP Strategy & Philosophy

**MVP Approach:** Experience MVP -- validate that a deliberately constrained, high-polish task app earns daily returning use through speed, clarity, and reliability.

**MVP success definition:** Not "all core CRUD works." MVP success is "a user can rely on this daily without needing to think about the tool."

**Decision center:** Sofia is the product center. Marcus and Priya are important validation paths, but if a developer-facing or API-facing improvement competes with the end-user trust loop, the end-user trust loop wins.

**Resource Requirements:** Single developer with full-stack TypeScript skills, Docker familiarity, and accessibility awareness. No designer required for v1 (the design is the constraint: one screen, one input, one list). Estimated scope: 2-3 weeks of focused development using BMAD-driven story execution.

### Innovation Angle: Personal Action as Durable Memory

Obsidian became valuable because it turned personal knowledge into durable, AI-readable memory. Noma occupies an analogous position for personal action: a tiny, stable system where humans, scripts, and eventually agents can place tasks that persist until resolved.

In v1, this manifests simply: a human adds tasks via the UI, a script adds tasks via the API, and both coexist in the same list. But the architectural implication is larger. The REST API and the simple, well-defined task model (`id`, `title`, `completed`, timestamps) create a stable surface that future AI agents, workflow automations, or LLM-driven assistants can write to and read from without needing to understand a complex schema or authenticate against a platform.

This is not a v1 feature -- it is a v1 architectural property. The product does not need to know about agents. It needs to be the kind of system that agents can use: predictable, durable, stateless in interaction, and honest about state. That is already the design thesis for human users. The same properties that make Noma trustworthy for Sofia make it useful for Priya's scripts and, eventually, for autonomous agents.

This angle does not change v1 scope. It clarifies why the API and the simple data model are not just developer affordances -- they are foundational to the product's long-term positioning as a personal action layer.

### MVP Feature Set (Phase 1)

#### Non-Negotiable Core (must exist and work correctly at launch)

These define the product thesis. If any of these fail, the product fails.

| Capability | Why It's Non-Negotiable |
|-----------|------------------------|
| Task creation with optimistic UI | Capture must feel instant -- this is the first-use trust moment |
| Task list display with active/completed visual hierarchy | Status must be obvious at a glance -- this is the daily-return value |
| Task completion toggle | Checking off is the primary satisfaction and the core loop's feedback signal |
| Task deletion with undo toast | Deletion is a high-trust action in a small app with no hierarchy and no archival. Undo is not a UX flourish -- it reduces fear and makes the app feel safe. Without it, users hesitate, and hesitation breaks the "just works" promise |
| In-place save failure indicator with retry | Optimistic updates must handle failure honestly. The user must never be unsure what actually happened |
| Error state with retry (page-level) | Failures must be transparent and recoverable, not blank screens |
| Persistent storage across sessions | Data durability is the baseline promise -- without it, trust is impossible |
| Responsive layout (320px-1440px+) | Mobile is a primary context, not an accommodation |
| Keyboard-navigable core actions | WCAG 2.2 AA baseline -- accessibility is a launch requirement |
| REST API (CRUD + health check) | Foundation for UI, API consumers, and container health monitoring |
| Input validation (1-256 chars, non-empty) | Prevents bad data without burdening the user |
| Docker Compose deployment with health checks | Canonical run method -- "clone, compose up, working app" |

#### Must Ship but Can Flex on Polish

These support the core experience. The capability must exist, but the specific implementation quality can flex if timelines tighten. The experience is sacred; the embellishment is not.

| Capability | What's Sacred vs. What Can Flex |
|-----------|-------------------------------|
| Empty state | Sacred: intentional, welcoming experience when no tasks exist. Flexible: illustration quality -- a clean text prompt is acceptable; a polished illustration is better |
| Loading state | Sacred: the app never shows a blank or broken screen during data fetch. Flexible: loading skeleton is ideal; a simple spinner is acceptable as fallback |
| Consistent API error response shape | Sacred: API consumers need predictable failure semantics. Flexible: exact error detail granularity |
| Layered test suite | Sacred: 70%+ meaningful coverage, minimum 5 E2E tests. Flexible: coverage distribution across unit/integration/E2E can shift based on what provides most confidence |
| Screen reader announcements (ARIA live regions) | Sacred: state changes are announced. Flexible: exact announcement phrasing can be refined post-launch |
| Color contrast and visual completion signals | Sacred: 4.5:1 contrast, completion not relying solely on color. Flexible: specific visual treatment (strikethrough, opacity, etc.) |

#### Marcus & Priya Requirements (Clean, Not Comprehensive)

Marcus needs clean setup and traceability -- not a tutorial ecosystem. Priya needs a reliable CRUD API with predictable JSON semantics -- not a developer platform. Their requirements are:

- README with setup instructions and architecture overview
- `docker-compose up` produces a working app in under 2 minutes
- BMAD artifacts present in `_bmad-output/` for methodology traceability
- API returns consistent JSON with standard HTTP status codes
- API-created and UI-created tasks are identical in storage and display

### Phased Development

**Phase 2 (Growth -- Additive Improvements):**
- Lightweight task prioritization (manual ordering or simple star/flag)
- Public, documented API with versioning
- One-click deploy recipes (Coolify, Portainer, etc.)
- Task text search/filter for longer lists

**Likely First Usability Pressure (may precede or overlap Phase 2):**
- Completed task collapse or hide. Directly connected to the core loop -- if real usage creates longer lists, visible completed tasks may erode the "instant clarity" promise. This is part of the hypothesis being tested in v1: the always-visible model works at small list sizes, but may need a lightweight collapse mechanism before any other growth feature.

**Phase 3 (Strategic Evolution -- Changes the Nature of the Product):**
- User accounts and cross-device sync. This is not just an additive feature -- it fundamentally changes the product's operational and conceptual complexity. Adding identity means Noma is no longer a zero-setup, no-account tool. This deserves deliberate strategic evaluation, not automatic progression.
- Agent-facing API extensions (structured task metadata, completion callbacks) -- building on the "personal action layer" innovation angle.
- Read-only RSS/JSON feed of open tasks
- Shared lists with link-based access
- Progressive Web App with offline support
- Hosted option for non-self-hosters

### Risk Mitigation Strategy

**Product Risk -- False Simplicity (Primary Risk):**
The biggest risk is not under-building or over-building. It is that simplicity becomes rigidity once real usage patterns emerge. Specifically: the app stays minimal, but users encounter friction because some tiny missing control becomes disproportionately painful -- no way to reduce visual clutter from completed tasks, no lightweight sort preference, no quick way to recover from an accidental deletion after the undo window closes. This is the central risk of simplicity-led products: what looks like discipline can become inflexibility. The mitigation is not to pre-build solutions, but to name the pressure points explicitly (completed-task accumulation, list ordering, error recovery windows) and watch for signals that the "always shown, always simple" model is creating friction rather than reducing it.

**Product Risk -- Clarity at Scale:**
The single-list, always-visible model is a hypothesis. It works beautifully with 5-20 tasks. It may degrade with larger accumulations of completed tasks. v1 ships with this model deliberately, and the team should monitor whether list length becomes the first real usability pressure.

**Product Risk -- Competing with Informal Systems:**
The main competitor is not Todoist. It is doing nothing special at all -- Notes, reminders, paper, mental memory, ad hoc habits. The product has to beat the user's tolerance for informal systems. That means the first-run experience and daily-return loop matter more than branding or differentiation language. If opening the app is even slightly slower or more confusing than typing in Notes, the product loses.

**Technical Risk -- State Honesty in Optimistic UI:**
The challenge is not just implementation complexity; it is state honesty. If optimistic behavior is inconsistent -- sometimes showing failures, sometimes silently succeeding, sometimes leaving ambiguous states -- users lose trust faster than if the app had simply been slower. Principle: every optimistic action must have a visible and understandable failure state, and no action should leave the user unsure what actually happened.

**Technical Risk -- Storage Durability:**
SQLite or similar file-based DB is sufficient for single-user v1. Architecture should abstract the storage layer so migration to PostgreSQL is straightforward if needed. Docker volume mount ensures data survives container restarts. No backup or replication in v1 -- this is a known limitation, documented in scope.

**Resource Risk -- Scope Creep:**
The decision filter ("does this make the core loop faster, clearer, or more trustworthy?") is the primary guard. Polish takes longer than features -- budget time for empty/loading/error states, accessibility, and test coverage. These are not post-launch activities; they are the product.

## Functional Requirements

Each requirement below is traceable to one or more user journeys and success criteria above. Together they form the capability contract for v1.

### Task Management

- FR1: Users can create a new task by entering a text title (1-256 characters, non-empty)
- FR2: Users can view all tasks in a single list with active tasks visually distinct from completed tasks
- FR3: Users can mark a task as completed by toggling its completion status
- FR4: Users can mark a completed task as active by toggling its completion status back
- FR5: Users can delete a task from the list
- FR6: Users can undo a task deletion within a brief time window after the action
- FR7: Users can see the total count of active (incomplete) tasks

### Task Display & Ordering

- FR8: Users can see their tasks organized with active tasks visually prominent and completed tasks visually demoted
- FR9: Users can see tasks ordered by creation time (newest first)
- FR10: Users can see each task's title and completion status at a glance

### Data Persistence

- FR11: Users' tasks persist across browser refreshes within the same deployment
- FR12: Users' tasks persist across server restarts within the same deployment
- FR13: Tasks created via the API are identical in storage and display to tasks created via the UI

### Application States

- FR14: Users see an intentional empty state when no tasks exist, encouraging first task creation
- FR15: Users see a loading indicator while tasks are being fetched from the server
- FR16: Users see a page-level error message with a retry action when the server is unreachable
- FR17: Users see an in-place failure indicator with retry when a task save (create, complete, delete) fails after an optimistic update
- FR18: Users' unsaved task input is preserved locally when a save operation fails, allowing retry without re-entry

### Input Validation

- FR19: The system rejects task creation with an empty title and communicates the requirement to the user
- FR20: The system rejects task creation with a title exceeding 256 characters and communicates the constraint to the user
- FR21: The system trims leading and trailing whitespace from task titles before saving

### REST API

- FR22: API consumers can create a task via `POST /api/todos` with a JSON body containing `title`
- FR23: API consumers can retrieve all tasks via `GET /api/todos`
- FR24: API consumers can update a task's completion status via `PATCH /api/todos/:id`
- FR25: API consumers can delete a task via `DELETE /api/todos/:id`
- FR26: API consumers can check application health via `GET /api/health`
- FR27: The API returns consistent JSON error responses with an error message and HTTP status code for all failure cases
- FR28: The API returns appropriate HTTP status codes (201 Created, 200 OK, 204 No Content, 400 Bad Request, 404 Not Found, 500 Internal Server Error)

### Responsive Design

- FR29: Users can perform all core actions (create, view, complete, delete) on mobile viewports (320px width minimum)
- FR30: Users can perform all core actions on desktop viewports (up to 1440px+ width)
- FR31: Primary actions (task input, complete/delete controls) maintain consistent placement across all viewport sizes

### Accessibility

- FR32: Users can perform all core actions (create, view, complete, delete, undo) using keyboard alone
- FR33: Users navigating via screen reader receive announcements when tasks are created, completed, deleted, or when errors occur
- FR34: Users navigating via screen reader can understand the empty, loading, and error states
- FR35: Visual completion indicators do not rely solely on color to communicate status

### Deployment

- FR36: Operators can start the full application stack (frontend + backend + storage) via a single `docker-compose up` command
- FR37: The application reports container health status via health check endpoints
- FR38: Operators can configure the application for development and test environments via environment variables

## Non-Functional Requirements

These quality attributes define how the system must perform, not what it must do. Each is measurable and tied to the product's trust thesis.

### Performance

- NFR1: Core API endpoints (`GET /api/todos`, `POST /api/todos`, `PATCH /api/todos/:id`, `DELETE /api/todos/:id`) respond in under 150ms at p95 under expected v1 load, measured against a production build.
- NFR2: UI interactions (task create, complete, delete) reflect state changes in under 200ms at p95 via optimistic updates, measured via Chrome DevTools Performance panel against production build served from Docker Compose stack.
- NFR3: First Contentful Paint under 1.5s and Largest Contentful Paint under 2.5s, measured against production build served over local network.
- NFR4: Initial-load JavaScript bundle (app shell) remains under 200KB gzipped.
- NFR5: Static assets use content-hashed filenames with immutable cache headers. HTML entry point uses no-cache to ensure fresh asset references.

### Security

- NFR6: All request data is validated server-side and persisted using parameterized database operations. User-provided content is rendered safely in the UI without executing markup or script.
- NFR7: All API responses set appropriate security headers: strict Content Security Policy (no `unsafe-inline` for scripts), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`.
- NFR8: The API validates and rejects malformed request bodies with appropriate 400-level error responses. No stack traces or internal details are exposed in error responses.
- NFR9: The application is designed for local/LAN deployment only in v1. Documentation explicitly warns against public internet exposure without additional authentication measures.
- NFR10: No third-party scripts, analytics, or telemetry. No outbound network calls from the application except to its own API.

### Reliability

- NFR11: Data persists across application restarts via Docker volume mounts. Container recreation does not cause data loss.
- NFR12: The storage layer supports the expected v1 usage pattern of one user accessing the app from one or more browser sessions plus occasional API writes, without corruption or data loss.
- NFR13: Every optimistic UI action has a defined and visible failure state. No action leaves the user in an ambiguous state about whether it succeeded.
- NFR14: `GET /api/health` returns within 1 second under normal conditions and reflects whether the application process is running and storage is reachable.
- NFR15: Todo records must always remain in a valid state (id, non-empty title, boolean completed, valid timestamps). Invalid records cannot be created through any API or storage path.
- NFR16: After a successful server response or page reload, the UI reflects the persisted canonical task state without duplicates or phantom items. Optimistic state and server-confirmed state must converge.

### Maintainability

- NFR17: Minimum 70% meaningful automated test coverage across application code through unit and integration tests, excluding configuration, boilerplate, and test files from measurement. End-to-end coverage is enforced separately through Playwright scenarios.
- NFR18: Minimum 5 Playwright E2E tests covering core user journeys, all passing against production build.
- NFR19: The codebase uses consistent TypeScript throughout frontend and backend with strict type checking enabled.
- NFR20: The storage layer is abstracted behind a repository interface, allowing migration from SQLite to PostgreSQL or another store without changing application logic.
- NFR21: A developer can start the full application stack with `docker-compose up`, and can build and run the automated test suite through documented project commands without additional manual setup.
