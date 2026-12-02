# Trader Journal

A Tauri + SvelteKit + TypeScript desktop trading journal. The UI implements the
10-screen design spec in `Design/UI-design.png` (text description in
`Design/`), styled with **Tailwind CSS**, written in **TypeScript**, and backed by
a **Tauri** shell.

## Stack

- **Desktop shell:** Tauri v2 (Rust)
- **Storage:** SQLite database (`traderj.sqlite` in the app data dir), managed by Rust `rusqlite`
- **Frontend framework:** SvelteKit 2 + Svelte 5 (runes)
- **Language:** TypeScript (strict) — JS configs were converted to TS
- **Styling:** Tailwind CSS v4 (via `@tailwindcss/vite`) — no CSS/SCSS files
- **Charts:** hand-rolled SVG (area, donut, bars)
- **Package manager:** Bun

## Commands

```bash
bun install
bun run dev        # Vite dev server on http://localhost:1420 (Tauri devUrl)
bun run build      # production build into /build (adapter-static)
bun run preview    # serve the production build
bun run check      # svelte-check (0 errors / 0 warnings as of writing)
bun run test       # Vitest unit tests (P&L math, instruments, dates, issues)
bun run tauri dev  # launch the Tauri desktop app
bun run tauri build # package the desktop app
```

CI (`.github/workflows/ci.yml`) runs `check`, `test`, the production build and
the Rust `cargo test` suite on every push to `main` and every pull request.

## Documentation

- [Getting started](docs/getting-started.md) — environment setup and commands
- [Architecture](docs/architecture.md) — source layout, data flow, state
- [Screens](docs/screens.md) — screen inventory and behaviour
- [Components](docs/components.md) — component library tour
- [Backend](docs/backend.md) — Tauri Rust side status and extension points
- [Commit conventions](docs/commit-conventions.md) — Nuta format enforced by `script-git.sh`

## Current status

Trading journal UI: shell (sidebar + top bar), overview, journal, analytics,
calendar, settings, help, log-trade modal, date-range picker, workspace switcher
and workspaces screen are implemented against **real user data** (no mock data).

Trades are persisted to a local **SQLite** database via Tauri commands
(`init_db`, `save_trade`, `update_trade`, `delete_trade`, `list_trades`, plus the
stock `greet`); see [Backend](docs/backend.md). First load asks for a username +
trader type; trades logged through the Log-trade form are stored and drive
Overview, Trade journal, Analytics and Calendar. Trades and accounts are scoped
to the active **workspace**, and journal rows can be edited or deleted. The
top-bar date-range calendar is a systemwide filter with current-date defaults.
Settings offers Profile, Notifications, Integrations (coming soon) and
Appearance (systemwide accent colour + base currency); settings, workspaces,
accounts and the active workspace persist across restarts.

In plain-browser mode (no Tauri backend) the app falls back to `localStorage`.
