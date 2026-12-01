# Architecture

## Stack

- **Tauri v2** desktop shell (`src-tauri/`) with the Vite dev server / static
  frontend split defined in `src-tauri/tauri.conf.json`.
- **SvelteKit 2** + **Svelte 5** (runes) with `@sveltejs/adapter-static`.
- **TypeScript** (strict) — all source is TS; JS configs (`vite.config.js`,
  `svelte.config.js`) were converted to TS (`vite.config.ts`, `svelte.config.ts`)
  and `@types/node` added.
- **Tailwind CSS v4** via `@tailwindcss/vite`; global CSS in `src/app.css`.
- **Storage:** **SQLite** (`traderj.sqlite`) via Rust `rusqlite` in `src-tauri`.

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
    constants.ts           # default workspace id/name
    data/trades.ts         # derived stats over a trade list (no mock data)
    utils/format.ts        # currency/number/date formatting (base currency aware)
    utils/date.ts          # local ISO date helpers (today, shifts, month math)
    state/ui.svelte.ts     # shared UI state ($state rune store)
    state/trades.svelte.ts # trade source of truth, synced with SQLite
    state/profile.svelte.ts# user profile (+ localStorage)
    state/settings.svelte.ts# base currency, timezone, appearance (+ localStorage)
    state/workspaces.svelte.ts# workspaces + accounts, scoped and persisted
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

- **Trades** are persisted in **SQLite** and loaded into `tradeState`
  (`src/lib/state/trades.svelte.ts`) via `loadTrades()`; `saveTrade()`,
  `updateTrade()` and `deleteTrade()` write through the matching Tauri command
  then reload. No mock data.
- Every trade carries a `workspaceId`; the data screens (Overview, Trade journal,
  Analytics, Calendar) show only trades from the selected workspace. Accounts
  are scoped the same way. Older rows are migrated to the default workspace.
- Pure helpers in `src/lib/data/trades.ts` compute derived stats from a given
  trade list (net P&L, win rate, profit factor, cumulative series, per-setup /
  per-weekday breakdowns, range filtering) so the UI is internally consistent.
- **P&L math** (`src/lib/data/trades.ts`):
  - Gross in quote currency: `(exit − entry) × lots × contractSize ×
    direction`.
  - Convert to account currency: quote == account → no conversion; account ==
    base → divide by the exit price; otherwise use an explicit `fxRate` or a
    `conversionPair`/`conversionPrice` (multiply or divide depending on the
    pair's orientation).
  - Net: `gross + swap + commission`; `commission` is signed (negative =
    cost) and falls back to `−fees` for UI-entered trades.
  - `contractSize` is the units in one lot: 100,000 for a standard FX lot,
    100 for gold, and Standard/Mini/Micro/Nano scale it by 1 / 0.1 / 0.01 /
    0.001. The form selects a lot type; `src/lib/utils/instruments.ts` resolves
    the units and the value stays overridable per trade.
  - Risk uses the **initial** stop loss, so moving the stop later does not
    change R-multiples. Helpers also cover pips, risk %, hold time, max
    drawdown, average win/loss, expectancy, running balances and setup/pair/
    session breakdowns. A 1-lot USDJPY move of 0.247 shows ≈$154.54 net.
- Formatting helpers in `src/lib/utils/format.ts`; currency output uses the
  systemwide **base currency** from `settingsState`. Settings and the workspace
  list/selection persist to `localStorage`; date defaults come from
  `src/lib/utils/date.ts` (local today), never a hard-coded demo date.
- Shared cross-screen state lives in `src/lib/state/*.svelte.ts` using Svelte 5
  module-level `$state`: `ui` (screen, log-trade modal, edited trade, date-range
  filter, search), `tradeState`, `profileState`, `settingsState`,
  `workspaceState`.
- **First load:** profile setup modal asks for username + trader type; restored
  from `localStorage`.
- Navigation is state-based (no router); the sidebar/top bar mutate the store.

## Charts

Hand-rolled SVG components under `src/lib/components/charts/`: area chart with
gradient fill, donut with legend, vertical bars. All in Tailwind-styled markup.

## Backend

Tauri commands are registered in `src-tauri/src/lib.rs` (`greet`, `init_db`,
`save_trade`, `update_trade`, `delete_trade`, `list_trades`); see
[Backend](backend.md).
