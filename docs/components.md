# Components

Reusable UI pieces live in `src/lib/components/`.

## Shell

- `Sidebar.svelte` — fixed 190px dark sidebar; logo, workspace switcher,
  nav (Overview / Trade journal / Analytics / Calendar), promo card, Settings and
  Help center.
- `TopBar.svelte` — breadcrumb (`Workspace / <page>`), search, date-range button,
  Log trade button, account avatar.
- `WorkspaceSwitcher.svelte` — workspace dropdown (popover).
- `DateRangePicker.svelte`, `MonthCalendar.svelte` — preset + dual-calendar range
  picker.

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
- Tailwind utility classes inline; design tokens as hex literals matching the spec
  (sidebar `#0B1411`, page bg `#F5F6F8`, card border `#E5E7EB`, green `#16A34A`,
  red `#DC2626`).
- Small dense text sizes (10–13px) per design spec.
