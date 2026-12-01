# Components

Reusable UI pieces live in `src/lib/components/`.

## Shell

- `Sidebar.svelte` — fixed 190px dark sidebar (off-canvas drawer below the `lg`
  breakpoint, toggled from the top bar with a hamburger and a backdrop);
  logo, workspace switcher, nav (Overview / Trade journal / Analytics /
  Calendar), promo card, Settings and Help center.
- `TopBar.svelte` — hamburger (opens the sidebar drawer below `lg`), page
  breadcrumb (`Workspace / <page>`), functional trade search (desktop inline /
  mobile second row), date-range filter button (current-date defaults), Log
  trade button (opens create mode), profile button (shows username on click).
- `WorkspaceSwitcher.svelte` — workspace dropdown (popover); selecting a
  workspace changes the data scope, manage/create open the Workspaces screen.
- `ProfileSetupModal.svelte` — first-load profile prompt (username + trader type).
- `LogTradeModal.svelte` — full trade entry form; creates a trade in the active
  workspace or edits the one passed in (`editing` prop), persists to SQLite.
  Picks a lot type (Standard/Mini/Micro/Nano) instead of a raw contract size,
  derives the units-per-lot from the symbol, and infers the quote→base FX rate
  (overridable). Previews net P&L in the base currency. Risk and the R-multiple
  use the stop recorded at entry, so moving the stop later does not rewrite
  the trade's original risk.
- `DateRangePicker.svelte`, `MonthCalendar.svelte` — preset + linked dual-calendar
  range picker anchored on the current month.

## UI primitives

- `ui/Card.svelte` — white card, optional title/subtitle/header action, children snippet.

## Charts (`charts/`)

- `AreaChart.svelte` — cumulative P&L area/line chart, gradient fill, grid, axes.
- `DonutChart.svelte` — win/loss donut with legend.
- `BarChart.svelte` — vertical signed bar chart.

## Screens (`screens/`)

One component per top-level screen; composed by `src/routes/+page.svelte` via the
`ui.screen` store value.

## Conventions

- Svelte 5 runes (`$state`, `$derived`) — no legacy stores in components.
- Tailwind utility classes inline; design tokens matching the spec (sidebar
  `#0B1411`, page bg `#F5F6F8`, card border `#E5E7EB`, accent green `#16A34A`,
  loss red `#DC2626`). The accent colour is the systemwide CSS variable
  `--tj-accent` (used as `bg-[var(--tj-accent)]` etc.), adjustable in Settings →
  Appearance; base currency flows through `src/lib/utils/format.ts`.
- Small dense text sizes (10–13px) per design spec.
