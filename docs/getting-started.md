# Getting started

## Prerequisites

- [Bun](https://bun.sh) (package manager used by this repo — `bun.lock` is committed)
- Node.js (only needed for editor/tooling integration)
- Tauri v2 prerequisites for desktop builds (Linux: `libwebkit2gtk-4.1-dev`, etc.)

## Setup

```bash
bun install
```

## Common commands

| Command | Purpose |
| --- | --- |
| `bun run dev` | Vite dev server (port 1420, strict) — used by `tauri dev` |
| `bun run build` | Production build via adapter-static into `build/` |
| `bun run preview` | Serve the production build |
| `bun run check` | `svelte-kit sync` + `svelte-check` (type + a11y lint) |
| `bun run test` | Vitest unit tests (P&L math, instruments, dates, GitHub issues) |
| `cargo test --manifest-path src-tauri/Cargo.toml` | Rust tests for the SQLite schema and upserts |
| `bun run tauri dev` | Launch the desktop app (runs `beforeDevCommand: bun run dev`) |
| `bun run tauri build` | Package the desktop app |

## Notes

- The frontend runs in SPA mode (`ssr = false` in `src/routes/+layout.ts`) because
  Tauri has no Node server; `adapter-static` uses `index.html` as fallback.
- Vite port is fixed at `1420` (strict) to match the Tauri dev server URL.
- Tailwind CSS v4 is wired through `@tailwindcss/vite`; global styles live in
  `src/app.css` (`@import "tailwindcss";`).
- TypeScript strict mode throughout; config files converted from JS to TS
  (`vite.config.ts`, `svelte.config.ts`) plus `@types/node`.
