# Noma — Design Language

> Version 1.0 · April 2026

---

## 1. Design Philosophy

Noma's visual identity is built on **trust in restraint**. Every design decision asks a single question: *does this make the core loop feel faster, clearer, or more trustworthy?* If not, it doesn't belong.

The aesthetic is **warm monochrome** — nearly colorless, with a single accent color (near-black) that carries all semantic weight. Color is reserved for two purposes: affirming completion and signaling errors. Everything else is communicated through spacing, weight, and motion.

### Principles

| Principle | What it means in practice |
|---|---|
| **Calm by default** | No gradients, no bright accents, no visual noise. The UI should feel like a clean sheet of paper. |
| **Earned attention** | Motion exists only to confirm user actions, not to decorate. Animations are short, functional, and ease-out. |
| **Legibility over personality** | Typography choices prioritize readability at small sizes. No display fonts, no decorative ligatures. |
| **Honest feedback** | Every state (loading, empty, error, success) has a designed response. The app never silently fails or ambiguously loads. |
| **Accessibility is structural** | Focus rings, ARIA labels, and `prefers-reduced-motion` support are not afterthoughts — they are part of the design system. |

---

## 2. Logo & Brand Mark

### Mark

The Noma mark is a **rounded square containing a checkmark**. It communicates completion, reliability, and decisiveness in a single glyph.

```
┌──────────┐
│          │   28×28px (in-app) / 32×32px (favicon)
│    ✓     │   Corner radius: 7px (mark) / 8px (favicon)
│          │   Fill: --text-primary (#1a1a1a)
└──────────┘   Check stroke: white, 2.5px, round caps
```

- **In-app mark**: 28×28, `rx="7"`, check stroke 2.5px
- **Favicon**: 32×32, `rx="8"`, check stroke 3px
- **Minimum clear space**: 8px on all sides

### Wordmark

The word **noma** is set in Inter 700, 1.375rem (22px), with tight tracking (`letter-spacing: -0.03em`). Always lowercase.

### Logo assembly

Mark and wordmark sit inline with `0.5rem` gap, vertically centered. On page load, the logo fades down into place (`logoIn`, 0.6s ease-out) and the check path draws itself (`drawCheck`, 0.5s ease-out, 0.3s delay).

### Usage rules

- Never use the wordmark without the mark.
- Never rotate, stretch, or recolor the mark beyond the defined tokens.
- On dark backgrounds (e.g. toasts), the mark is not shown — only text.

---

## 3. Color System

Noma uses a deliberately narrow palette. All values are defined as CSS custom properties on `:root`.

### Core palette

| Token | Hex | Role |
|---|---|---|
| `--bg` | `#f8f8f6` | Page background. Warm off-white, not clinical. |
| `--surface` | `#ffffff` | Card/input backgrounds. Pure white for contrast. |
| `--text-primary` | `#1a1a1a` | Body text, headings, the accent color. Near-black. |
| `--text-secondary` | `#737373` | Supportive text, descriptions. |
| `--text-tertiary` | `#a3a3a3` | Placeholders, metadata, completed task text. |
| `--border` | `#e5e5e5` | Input borders, card borders, checkbox outlines. |
| `--border-subtle` | `#f0f0ee` | Intra-card dividers between list items. |

### Accent & semantic colors

| Token | Hex | Role |
|---|---|---|
| `--accent` | `#1a1a1a` | Primary action (add button), same as text-primary. Monochrome identity. |
| `--accent-hover` | `#333333` | Hover state for primary actions. |
| `--check-done` | `#1a1a1a` | Filled checkbox for completed tasks. |
| `--red` | `#e54d2e` | Destructive text and error messages. Warm red, not aggressive. |
| `--red-bg` | `#fff1ee` | Error/destructive background tint. |
| `--red-border` | `#ffd1c7` | Error alert borders. |
| `--focus-ring` | `rgba(0,0,0,0.08)` | Focus outline for keyboard navigation. Subtle, not distracting. |

### Ambient background

The page has two fixed pseudo-element radial gradients (on `body::before` and `body::after`) creating barely-visible soft circles in opposite corners. These add warmth and depth without any visible edge or color — they are felt, not seen.

- Top-right: 400px circle, `rgba(0,0,0,0.018)`, offset -160px/-120px
- Bottom-left: 500px circle, `rgba(0,0,0,0.015)`, offset -200px/-150px

### Dark mode

Not implemented in v1. The token-based architecture supports a future `@media (prefers-color-scheme: dark)` override without structural changes.

---

## 4. Typography

### Typeface

**Inter** (variable, 14–32 optical size), loaded from Google Fonts with weights 400, 500, 600, 700. Fallbacks: `system-ui`, `-apple-system`, `sans-serif`.

### Scale

| Use | Size | Weight | Tracking | Example |
|---|---|---|---|---|
| Logo wordmark | 1.375rem (22px) | 700 | -0.03em | `noma` |
| Empty state heading | 1.0625rem (17px) | 600 | normal | "All clear" |
| Task title | 0.875rem (14px) | 400 | normal | "Ship the Noma app" |
| Input text | 0.875rem (14px) | 400 | normal | User-typed content |
| Placeholder | 0.875rem (14px) | 400 | normal | "What needs to be done?" |
| Body small | 0.8125rem (13px) | 500 | normal | Toast message, error banner |
| Metadata | 0.6875rem (11px) | 600 | 0.06em | "3 TASKS REMAINING" |
| Error hint | 0.75rem (12px) | 500 | normal | "Task title is required" |
| Toast action | 0.75rem (12px) | 600 | 0.04em | "UNDO" |

### Rendering

```css
-webkit-font-smoothing: antialiased;
-moz-osx-font-smoothing: grayscale;
line-height: 1.5;
```

### Text formatting rules

- **Metadata and labels**: uppercase, tracked out (0.04–0.06em)
- **Body and task titles**: sentence case, normal tracking
- **Completed task text**: `line-through`, color fades to `--text-tertiary`
- **Selection highlight**: `rgba(0,0,0,0.06)` — barely tinted, not distracting

---

## 5. Spacing & Layout

### Container

Content is centered at `max-width: 520px` with `1rem` horizontal padding and `1.75rem` top / `5rem` bottom padding. The bottom padding reserves space for the floating undo toast.

### Component spacing

| Context | Value |
|---|---|
| Header top padding | 2.5rem |
| Input → task list gap | 1.25rem (form margin-bottom) |
| Task list card border radius | 12px |
| Input wrapper border radius | 12px |
| Task item vertical padding | 0.6875rem |
| Task item horizontal padding | 0.875rem |
| Checkbox ↔ title gap | 0.625rem |
| Add button size | 2.25rem × 2.25rem |
| Add button border radius | 8px |
| Checkbox size | 1.25rem × 1.25rem |
| Checkbox border radius | 6px |
| Delete button size | 1.5rem × 1.5rem |

### Elevation

Noma uses minimal elevation. The only shadows in the system:

| Surface | Shadow |
|---|---|
| Task list card | `0 1px 3px rgba(0,0,0,0.04)` |
| Undo toast | `0 8px 30px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.1)` |
| Retry button (hover) | `0 1px 3px rgba(0,0,0,0.06)` |

---

## 6. Iconography

All icons are inline SVGs — no icon library. They use `stroke` (not fill) with `strokeLinecap="round"` and `strokeLinejoin="round"` for a soft, hand-drawn feel.

### Icon inventory

| Icon | Size | Stroke | Context |
|---|---|---|---|
| Plus (`+`) | 18×18 (viewBox 20) | 2px | Add task button |
| Check (✓) | 10×10 (viewBox 12) | 2px | Task checkbox (completed) |
| Close (×) | 14×14 (viewBox 16) | 1.75px | Delete task button |
| Alert circle | 28×28 (viewBox 24) | 1.5px | Error state |
| Retry arrow | 14×14 (viewBox 16) | 1.75px | Retry button |
| Clipboard (illustration) | 120×120 | 1.5px | Empty state |

### Icon behavior

- **Checkmark**: hidden at `opacity: 0`, `scale(0.6)`. On completion, transitions to `opacity: 1`, `scale(1)` with a spring curve (`cubic-bezier(0.34, 1.56, 0.64, 1)`).
- **Delete ×**: hidden at `opacity: 0` until parent row is hovered/focused. On hover, scales to 1.1 with red background tint. On click, scales to 0.9 for tactile feedback.
- **Retry arrow**: rotates -90° on button hover, suggesting the "try again" action.
- **Empty state clipboard**: lines slide in sequentially (staggered 0.1s), floating checkmark badge pops in with overshoot and then gently bobs up and down (3s infinite).

---

## 7. Motion & Animation

### Philosophy

Motion in Noma is **confirmatory**, not decorative. Animations:
1. Acknowledge the user's action happened
2. Orient the user about what changed
3. Exit quickly — nothing should loop except idle ambient animations

### Timing reference

| Token | Duration | Easing | Use |
|---|---|---|---|
| Micro | 0.1s | ease | Hover background tints |
| Fast | 0.15–0.18s | ease-out / `cubic-bezier(0.4,0,0.2,1)` | Button states, checkbox transitions, focus rings |
| Medium | 0.25–0.35s | ease-out | Page section fade-ups, list item entrances, toast appearance |
| Slow | 0.4–0.6s | ease-out | Logo entrance, empty state illustration build |
| Ambient | 2–3s | ease-in-out | Floating badge bob, clipboard dot pulse |

### Animation catalog

| Name | Duration | Easing | Description |
|---|---|---|---|
| `logoIn` | 0.6s | ease-out | Logo fades down from -6px |
| `drawCheck` | 0.5s | ease-out, 0.3s delay | SVG check path draws on via stroke-dashoffset |
| `fadeUp` | 0.4–0.45s | ease-out, staggered | Input and content sections fade up from +8px |
| `itemIn` | 0.25s | ease-out | Individual task rows fade up from +4px |
| `listIn` | 0.35s | ease-out | Task list card fades up from +6px |
| `toastIn` | 0.35s | `cubic-bezier(0.34,1.56,0.64,1)` | Toast slides up with spring overshoot |
| `shake` | 0.35s | ease-in-out | Validation error text shakes horizontally |
| `wiggle` | 0.5s | ease-in-out | Error icon rotates ±6° |
| `checkPop` | 0.35s | ease-out, 0.6s delay | Empty state badge pops in with scale overshoot |
| `float` | 3s | ease-in-out, infinite | Empty state badge gently bobs ±4px |
| `lineSlide` | 0.4s | ease-out, staggered | Empty state placeholder lines slide in from left |
| `pulse` | 2s | ease-in-out, infinite | Empty state clip dot fades in and out |
| `bounce` | 1.2s | ease-in-out, infinite | Loading dots bounce up 6px, staggered 0.15s |

### Reduced motion

All animations and transitions are neutralized when `prefers-reduced-motion: reduce` is active:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 8. Component Patterns

### Input field

A single `<form>` containing a text input and a square add button, wrapped in a bordered container. The container gains a focus ring on `:focus-within`. The add button shows a `+` SVG icon and is disabled (25% opacity) when the input is empty.

```
┌─────────────────────────────────────┬───┐
│  What needs to be done?             │ + │
└─────────────────────────────────────┴───┘
  12px radius        8px radius, 36×36px
  1px --border       fill: --accent
```

### Task row

Each row is a `<li>` with a hidden native checkbox, a custom checkmark span, the task title, and a delete button that appears on hover.

```
 ○  Ship the Noma app                     (hover: ×)
─────────────────────────────────────────────────────
 ●  Go to the bank                        (hover: ×)
    ↑ completed: filled --check-done, white ✓
    title: line-through, --text-tertiary
```

- Unchecked: 1.5px `--border` outline, rounded 6px
- Checked: filled `--check-done`, ✓ springs in with overshoot curve
- Row hover: `rgba(0,0,0,0.018)` background tint
- Delete: hidden → visible on row hover, red tint on hover

### Task list card

White surface card with 12px radius, 1px `--border`, minimal shadow. Header shows metadata count in uppercase tracked-out 11px type.

### Undo toast

Fixed-position pill at bottom center. Dark background (`--text-primary`), white text, prominent shadow. Slides up with spring easing. Contains message + uppercase UNDO button with frosted-glass background (`rgba(255,255,255,0.15)`).

### Empty state

Centered illustration + heading + subtext. The illustration is a hand-drawn clipboard SVG with placeholder lines and a floating checkmark badge. Lines build in sequentially, badge pops in with bounce, then gently bobs. Communicates readiness without emptiness.

### Loading state

Three bouncing dots (6px circles, `--text-tertiary`) with staggered timing, centered with "Loading…" text below. No spinner — dots feel lighter and more optimistic.

### Error state

Alert circle SVG icon (warm red stroke) with a wiggle entrance animation, error message, and a ghost-style retry button containing a rotating arrow icon.

---

## 9. Interaction States

| Element | Default | Hover | Active | Focus | Disabled |
|---|---|---|---|---|---|
| Add button | `--accent` bg, white icon | `--accent-hover`, scale 1.04 | scale 0.94 | — | 25% opacity |
| Task row | transparent | `rgba(0,0,0,0.018)` | — | — | — |
| Checkbox (unchecked) | `--border` outline | `--text-tertiary` outline | — | 3px `--focus-ring` | — |
| Checkbox (checked) | `--check-done` fill, white ✓ | — | — | 3px `--focus-ring` | — |
| Delete button | hidden (opacity 0) | visible, red-bg tint, scale 1.1 | scale 0.9 | visible | — |
| Retry button | `--surface` bg, `--border` | darker border, subtle shadow | scale 0.96 | — | — |
| Undo button | `rgba(255,255,255,0.15)` | `rgba(255,255,255,0.25)` | — | 2px white outline | — |
| Input wrapper | `--border` | — | — | `--accent` border + 3px ring | — |

---

## 10. Responsive Behavior

### Breakpoints

Noma does not use breakpoints. The 520px `max-width` container with 1rem padding naturally adapts from 320px mobile to ultrawide. All components use flexible layouts (flex, percent widths).

### Touch targets

- Add button: 36×36px (exceeds 44px with padding zone)
- Checkbox label: full row height (≈42px tap target)
- Delete button: 24×24px visible, hover zone is the full row right edge
- Undo toast button: padded to ≥40px tap target

---

## 11. File Architecture

```
frontend/src/
├── index.css                          ← Global tokens + resets
├── App.module.css                     ← Layout + page transitions
└── components/
    ├── NomaLogo/
    │   ├── NomaLogo.tsx               ← SVG mark + wordmark
    │   └── NomaLogo.module.css        ← Logo animation
    ├── TaskInput/
    │   ├── TaskInput.tsx              ← Form + inline SVG icons
    │   └── TaskInput.module.css       ← Input + button styles
    ├── TaskList/
    │   ├── TaskList.tsx               ← List container + count
    │   └── TaskList.module.css        ← Card styles
    ├── TaskItem/
    │   ├── TaskItem.tsx               ← Row + checkbox + delete
    │   └── TaskItem.module.css        ← Row interaction states
    ├── EmptyState/
    │   ├── EmptyState.tsx             ← Clipboard illustration
    │   └── EmptyState.module.css      ← Illustration animations
    ├── LoadingState/
    │   ├── LoadingState.tsx           ← Bouncing dots
    │   └── LoadingState.module.css    ← Dot animation
    ├── ErrorState/
    │   ├── ErrorState.tsx             ← Alert icon + retry
    │   └── ErrorState.module.css      ← Wiggle + retry hover
    └── UndoToast/
        ├── UndoToast.tsx              ← Toast message + undo action
        └── UndoToast.module.css       ← Toast entrance animation
```

Styles are co-located via **CSS Modules** — each component owns its styles. No shared utility classes. All cross-component consistency flows through the CSS custom properties defined in `index.css`.

---

## 12. Design Decisions Log

| Decision | Rationale |
|---|---|
| Monochrome palette with near-black accent | Color should not compete with the user's content. A single accent color makes the system predictable and calm. |
| Inter as sole typeface | Variable font with excellent small-size rendering. Neutral enough to disappear, professional enough to feel trustworthy. |
| Inline SVG icons (no library) | 6 icons total. A library would add weight for no benefit. Inline SVGs allow per-icon animation control. |
| CSS Modules over Tailwind/styled-components | Scoped by default, zero runtime, native CSS features (custom properties, animations). Matches the "no overhead" product philosophy. |
| Stroke-based icons, round caps | Creates a softer, hand-drawn quality that contrasts with the geometric UI. Makes the app feel approachable. |
| Spring easing on checkbox and toast | Overshoot curves feel physically real. They signal "something happened" without being distracting. |
| Delete button hidden until hover | Reduces visual noise on the default view. The delete action exists but does not demand attention. |
| Warm off-white background (#f8f8f6) | Pure white feels clinical. The 2-point warm shift makes the screen feel like paper. |
| No dark mode in v1 | Correct implementation requires testing every component state. Token architecture supports it; shipping a broken version would undermine trust. |
| `prefers-reduced-motion` kills all animation | Accessibility is non-negotiable. Users who disable motion get the same information without any animation. |
