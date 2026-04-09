---
title: "Product Brief: aine-todo-app"
status: "complete"
created: "2026-04-09"
updated: "2026-04-09"
inputs:
  - "PRD (provided by user)"
  - "Web research: competitive landscape, market trends, UX best practices"
  - "Review: Skeptic, Opportunity, Developer Experience lenses"
---

# Product Brief: Noma App

## Executive Summary

People don't lack tools for managing tasks -- they drown in them. Every major platform ships a built-in reminder system, and the productivity app market offers hundreds of alternatives, each adding features that most users never touch. The result is paradoxical: the more options people have, the less reliably they track what actually needs doing.

Noma is a deliberately minimal, full-stack web application for personal task management. It does four things -- create, view, complete, and delete tasks -- and does them with zero friction, instant feedback, and a polished experience across desktop and mobile. No sign-up wall, no onboarding wizard, no notification settings. Open the app, see your list, act on it. Your data stays on infrastructure you control -- no vendor account, no telemetry, no lock-in.

This is not an attempt to compete with Todoist or Microsoft To Do on feature breadth. It is a bet that radical simplicity, reliability, and a clean interface win for the growing segment of users who are fatigued by over-engineered productivity software -- and that a solid, well-architected foundation can evolve if the product earns the right to grow.

## The Problem

Personal task management should be the simplest digital activity imaginable: write down what you need to do, check it off when it's done. Yet existing solutions introduce friction at every turn:

- **Ecosystem lock-in.** Apple Reminders works beautifully on an iPhone and poorly everywhere else. Google Tasks lives inside Gmail. Microsoft To Do requires a Microsoft account. Users who work across platforms or prefer the open web are forced to pick a walled garden -- and trust a vendor with their data.
- **Feature bloat.** TickTick bundles habits, Pomodoro timers, and calendar views. Todoist offers projects, labels, filters, and natural language parsing. For a user who simply wants a list, these features are cognitive overhead -- settings to configure, interfaces to learn, capabilities to feel guilty about ignoring.
- **Unreliable simplicity.** Lighter tools often suffer from sync bugs, date-handling quirks, or visibility issues that erode trust. "Simple" shouldn't mean "fragile."

The cost of the status quo is subtle but real: users abandon task tracking entirely, scatter todos across sticky notes and messaging apps, or spend more time organizing their system than acting on their tasks.

## The Solution

Noma provides a single-screen web application where users immediately see their task list and can add, complete, or remove items with minimal interaction. The interface ships with purposeful states: a loading skeleton while data fetches, an illustrated empty state when no tasks exist, inline error messages with retry options when something fails, and visual distinction between active and completed tasks.

Each task is a lightweight record: an identifier, a short text description (max 256 characters), a completion flag, and creation/update timestamps. No tags, no priorities, no dates -- by design.

The backend exposes a small, well-defined REST API with full CRUD semantics, input validation, and consistent error responses. Data is persisted durably across sessions in a single-node data store. The API is scriptable and automatable -- a `curl` command or a cron job can interact with your tasks without touching the UI.

The entire system runs as a containerized stack via Docker Compose, intended for local or LAN deployment. Without authentication, the application should not be exposed to the public internet; this is an intentional boundary for v1, not an oversight.

## What Makes This Different

- **Radical constraint as a feature.** Single route, no modals, no onboarding flow. The out-of-scope list is a promise to users: we will not add things that waste your attention.
- **Privacy and data ownership.** Self-hosted by default. No accounts, no telemetry, no cloud dependency. Your tasks live on your machine.
- **Platform-neutral.** A responsive web app accessible from any device with a browser, with no dependency on Apple, Google, or Microsoft ecosystems.
- **Scriptable.** A documented REST API means power users can automate task workflows without touching the UI.
- **Quality over novelty.** Every interaction is tested and accessible. 70%+ meaningful test coverage and WCAG 2.2 AA compliance are success criteria, not aspirations.

## Who This Serves

**Primary user: The overwhelmed simplifier.** Someone who has tried multiple productivity tools, found them all too much, and wants a clean, fast, no-nonsense task list. They may be a developer, a student, or a knowledge worker -- the common thread is that they value clarity over capability and want a tool that gets out of the way. They are comfortable running Docker or accessing a LAN service.

**Secondary user: The builder-learner.** Developers and teams using this project as a reference implementation for full-stack architecture, spec-driven development (BMAD), testing strategy, and containerized deployment. The codebase is as much a product as the running application.

**Decision rule:** When primary and secondary audiences conflict, end-user simplicity wins. Developer affordances (annotations, example configs, extended docs) live in the repository, not in the product interface.

## Success Criteria

| Criterion | Measure |
|-----------|---------|
| Usability | A new user performs all core actions (create, view, complete, delete) without guidance |
| Performance | Interactions use optimistic updates; p95 interaction-to-paint under 200ms on localhost |
| Durability | Data persists across browser refreshes and server restarts within the same deployment |
| Responsiveness | UI is usable on viewports from 320px (mobile) to 1440px+ (desktop) |
| Deployability | Application starts and passes health checks via `docker-compose up` |
| Test coverage | Minimum 70% meaningful coverage across application code (unit + integration + E2E) |
| Accessibility | Zero critical WCAG 2.2 AA violations on core task flows, verified by automated audit (axe-core) + manual keyboard/screen-reader check |

## Scope

**In for v1:**
- Task CRUD (create, read, update completion status, delete)
- Task model: id, title (1-256 chars, non-empty), completed (boolean), createdAt, updatedAt
- Responsive single-page web UI with loading, empty, and error states
- RESTful API with input validation and consistent error responses
- Persistent single-node data storage across sessions
- Docker Compose deployment (local/LAN topology)
- Layered test suite: API contract tests, component tests, E2E for critical user paths

**Explicitly out for v1 -- and these are commitments, not limitations:**
- User accounts and authentication
- Multi-user support or collaboration
- Task prioritization, deadlines, or due dates
- Categories, labels, or projects
- Notifications or reminders
- Offline support or sync
- Native mobile applications
- Public internet deployment without additional security measures
- Data backup or replication

## Vision

If Noma proves that radical simplicity resonates, the product can evolve thoughtfully: optional user accounts for cross-device sync, lightweight prioritization, and a public API for integrations. The architecture is designed to support this growth without requiring a rewrite. But v1 ships only what earns its place -- a fast, reliable, beautiful task list that respects the user's attention.
