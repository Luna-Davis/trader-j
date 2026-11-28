# Architecture

## Stack

- **Tauri v2** desktop shell (`src-tauri/`) with the Vite dev server / static
  frontend split defined in `src-tauri/tauri.conf.json`.
- **SvelteKit 2** + **Svelte 5** (runes) with `@sveltejs/adapter-static`.
- **TypeScript** (strict) — all source is TS; JS configs (`vite.config.js`,
  `svelte.config.js`) were converted to TS (`vite.config.ts`, `svelte.config.ts`)
  and `@types/node` added.
- **Tailwind CSS v4** via `@tailwindcss/vite`; global CSS in `src/app.css`.

## Source layout

```
src/
  app.css                  # Tailwind import
  app.html                 # HTML shell
  routes/
    +layout.ts             # ssr = false (SPA)
    +layout.svelte         # imports app.css, renders slot
    +page.svelte           # app shell: sidebar + topbar + screen switch + modal
  lib/
    types.ts               # shared TS types (Trade, ScreenId, ...)
    data/trades.ts         # mock dataset + derived stats
    utils/format.ts        # currency/number/date formatting
    state/ui.svelte.ts     # shared UI state ($state rune store)
    components/
      Sidebar.svelte
      TopBar.svelte
      WorkspaceSwitcher.svelte
      LogTradeModal.svelte
      DateRangePicker.svelte
      MonthCalendar.svelte
      ui/Card.svelte
      charts/AreaChart.svelte
      charts/DonutChart.svelte
      charts/BarChart.svelte
    screens/
      OverviewScreen.svelte
      JournalScreen.svelte
      AnalyticsScreen.svelte
      CalendarScreen.svelte
      SettingsScreen.svelte
      HelpScreen.svelte
      WorkspacesScreen.svelte
```

## Data flow

- Mock data lives in `src/lib/data/trades.ts`; derived stats (net P&L, win rate,
  profit factor, cumulative series, per-setup / per-weekday breakdowns) are
  computed from it so the UI is always internally consistent.
- Formatting helpers in `src/lib/utils/format.ts`.
- Shared cross-screen state (`current screen`, `log trade modal open`) lives in
  `src/lib/state/ui.svelte.ts` using Svelte 5 module-level `$state`.
- Navigation is state-based (no router); the sidebar/top bar mutate the store.

## Charts

Hand-rolled SVG components under `src/lib/components/charts/`: area chart with
gradient fill, donut with legend, vertical bars. All in Tailwind-styled markup.

## Backend

Tauri commands are registered in `src-tauri/src/lib.rs`. No trade-persistence
commands exist yet; see [Backend](backend.md).
