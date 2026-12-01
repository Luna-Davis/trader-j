# Backend (Tauri / Rust)

- Rust source: `src-tauri/src/lib.rs` (library + Tauri commands), `src-tauri/src/main.rs`.
- Config: `src-tauri/tauri.conf.json`, capabilities in `src-tauri/capabilities/default.json`.
- Storage: **SQLite** via `rusqlite`. The database file `traderj.sqlite` is
  created in the app data directory on startup; the `trades` table is created if
  it doesn't exist.

## Commands

| Command | Signature | Purpose |
| --- | --- | --- |
| `greet` | `(name: string) -> string` | Stock scaffold example. |
| `init_db` | `() -> Result<(), string>` | Create `trades` table if missing. |
| `save_trade` | `(trade: TradeInput) -> Result<string, string>` | Insert or upsert a trade (`ON CONFLICT(id) DO UPDATE`). Returns the id. |
| `list_trades` | `() -> Result<TradeRecord[], string>` | All trades, newest first. |

`TradeInput` / `TradeRecord` use `serde(rename_all = "camelCase")`, matching the
frontend `Trade` type (`id`, `symbol`, `side`, `setup`, `status`, `date`,
`entryTime`, `exitTime`, `entryPrice`, `exitPrice`, `size`, `fees`,
`stopLoss?`, `takeProfit?`, `account`, `notes?`).

## Schema

```sql
CREATE TABLE IF NOT EXISTS trades (
    id TEXT PRIMARY KEY,
    symbol TEXT NOT NULL,
    side TEXT NOT NULL,
    setup TEXT NOT NULL,
    status TEXT NOT NULL,
    date TEXT NOT NULL,
    entry_time TEXT NOT NULL,
    exit_time TEXT NOT NULL,
    entry_price REAL NOT NULL,
    exit_price REAL NOT NULL,
    size REAL NOT NULL,
    fees REAL NOT NULL,
    stop_loss REAL,
    take_profit REAL,
    account TEXT NOT NULL,
    notes TEXT
);
```

## Frontend bridge

- `src/lib/state/trades.svelte.ts` wraps `invoke("list_trades")` /
  `invoke("save_trade", { trade })`.
- In plain-browser mode (no Tauri backend) `invoke` throws; the app falls back
  to `localStorage` (key `tj-trades`) and in-memory state.
- `@tauri-apps/api` is used for `invoke`; `@tauri-apps/plugin-opener` is
  installed (opener permission granted in `capabilities/default.json`).

## Verify

```bash
cd src-tauri
cargo check   # or: bun run tauri dev
```

## Adding a command

```rust
#[tauri::command]
fn my_command(state: tauri::State<AppState>, /* args */) -> Result<(), String> {
    Ok(())
}
```

Then register with `tauri::generate_handler![/* ..., */ my_command]` and call
from the frontend via `invoke("my_command", { /* args */ })`.
