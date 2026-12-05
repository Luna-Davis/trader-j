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

## Releases

Pushing a `v*` tag runs `.github/workflows/release.yml`, which builds every
platform in parallel and attaches the assets to a **draft** GitHub release.
Review the draft, then publish it.

`.github/workflows/build-*.yml` can also be dispatched manually from the
Actions tab. A manual run only uploads a workflow **artifact**; it does not
attach anything to a GitHub release. Only the tag-triggered `Release` workflow
publishes release assets.

### Required secrets

Desktop builds have `createUpdaterArtifacts: true`, so the updater key is
mandatory:

| Secret | Purpose |
| --- | --- |
| `TAURI_SIGNING_PRIVATE_KEY` | Updater signing key (required) |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | Only if the key is encrypted |

### Android release signing

Without a keystore, manual Android builds fall back to a debug-signed APK, but
a **tag release fails** instead of publishing that debug APK. Create a keystore
and add its values as secrets:

```bash
keytool -genkey -v -keystore release.keystore -alias traderj -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Trader Journal, O=Luna Davis, C=US"
openssl base64 -A -in release.keystore -out keystore.b64   # paste into ANDROID_KEYSTORE_BASE64
```

| Secret | Purpose |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Base64 of the `.keystore` file (enables release signing) |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias (`traderj` above) |
| `ANDROID_KEY_PASSWORD` | Key password |

Keep `release.keystore` out of git. Losing it means you can no longer publish
updates to an already-installed app under the same package name.

Draft releases are only visible when signed in; the public releases page hides
them until you publish.

iOS builds are unsigned unless Apple credentials are configured; see
`.github/workflows/build-ios.yml` for the accepted secret names.
