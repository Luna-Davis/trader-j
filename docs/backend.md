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
| `init_db` | `() -> Result<(), string>` | Create/migrate the `trades` table. |
| `save_trade` | `(trade: TradeInput) -> Result<string, string>` | Insert or upsert a trade (`ON CONFLICT(id) DO UPDATE`). Returns the id. |
| `update_trade` | `(trade: TradeInput) -> Result<(), string>` | Upsert an edited trade. |
| `delete_trade` | `(id: string) -> Result<(), string>` | Delete a trade by id. |
| `list_trades` | `() -> Result<TradeRecord[], string>` | All trades, newest first. |

`TradeInput` / `TradeRecord` use `serde(rename_all = "camelCase")`, matching the
frontend `Trade` type (`id`, `workspaceId`, `symbol`, `side`, `setup`, `status`,
`date`, `exitDate?`, `entryTime`, `exitTime`, `entryPrice`, `exitPrice`, `size`,
`fees`, `contractSize?`, `fxRate?`, `stopLoss?`, `takeProfit?`, `account`,
`notes?`). `contractSize` and `fxRate` store the multipliers used to turn a
price move into account-currency P&L (see below).

## Schema

```sql
CREATE TABLE IF NOT EXISTS trades (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL DEFAULT 'ws-personal',
    symbol TEXT NOT NULL,
    side TEXT NOT NULL,
    setup TEXT NOT NULL,
    status TEXT NOT NULL,
    date TEXT NOT NULL,
    exit_date TEXT,
    entry_time TEXT NOT NULL,
    exit_time TEXT NOT NULL,
    entry_price REAL NOT NULL,
    exit_price REAL NOT NULL,
    size REAL NOT NULL,
    fees REAL NOT NULL,
    contract_size REAL,
    fx_rate REAL,
    stop_loss REAL,
    take_profit REAL,
    account TEXT NOT NULL,
    notes TEXT
);
```

`ensure_schema` creates the table and additively migrates databases created by
older releases: `workspace_id` (existing rows get `ws-personal`), `exit_date`,
`contract_size` and `fx_rate`. It runs on startup and before each command, so
upgrades are automatic.

## Frontend bridge

- `src/lib/state/trades.svelte.ts` wraps `invoke("list_trades")`,
  `invoke("save_trade", { trade })`, `invoke("update_trade", { trade })` and
  `invoke("delete_trade", { id })`.
- In plain-browser mode (no Tauri backend) `invoke` throws; the app falls back
  to `localStorage` (key `tj-trades`) and in-memory state.
- Workspaces, accounts, the active workspace, settings and the profile persist
  to `localStorage`; only trades live in SQLite.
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
