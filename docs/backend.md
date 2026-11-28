# Backend (Tauri / Rust)

- Rust source: `src-tauri/src/lib.rs` (library + Tauri commands), `src-tauri/src/main.rs`.
- Config: `src-tauri/tauri.conf.json`, capabilities in `src-tauri/capabilities/default.json`.
- Current command set: only the stock scaffold `greet` (see
  https://tauri.app/develop/calling-rust/).

## Status

The trading journal backend is not wired yet. The frontend currently renders a
mock dataset (`src/lib/data/trades.ts`) and has no persistence layer.

## Adding a command

```rust
#[tauri::command]
fn save_trade(state: tauri::State<AppState>, trade: serde_json::Value) -> Result<(), String> {
    // ...
    Ok(())
}
```

Then register with `tauri::generate_handler![save_trade]` and call from the
frontend via `@tauri-apps/api`'s `invoke("save_trade", { trade })`.

## Frontend bridge

`@tauri-apps/api` and `@tauri-apps/plugin-opener` are installed; the opener
permission is granted in `capabilities/default.json`. Future commands should use
the standard `#[tauri::command]` pattern and typed payloads.
