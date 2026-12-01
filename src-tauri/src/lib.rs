// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
use rusqlite::{params, Connection};
use serde::Serialize;
use std::sync::Mutex;
use tauri::Manager;

/// SQLite-backed trade persistence. The database lives in the app data
/// directory and is created on startup.
pub struct AppState {
    db: Mutex<Connection>,
}

const SCHEMA: &str = "CREATE TABLE IF NOT EXISTS trades (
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
)";

const UPSERT_TRADE: &str = "INSERT INTO trades (id, workspace_id, symbol, side, setup, status, date, exit_date, entry_time, exit_time, entry_price, exit_price, size, fees, contract_size, fx_rate, stop_loss, take_profit, account, notes) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,?17,?18,?19,?20)
     ON CONFLICT(id) DO UPDATE SET workspace_id=excluded.workspace_id, symbol=excluded.symbol, side=excluded.side, setup=excluded.setup, status=excluded.status, date=excluded.date, exit_date=excluded.exit_date, entry_time=excluded.entry_time, exit_time=excluded.exit_time, entry_price=excluded.entry_price, exit_price=excluded.exit_price, size=excluded.size, fees=excluded.fees, contract_size=excluded.contract_size, fx_rate=excluded.fx_rate, stop_loss=excluded.stop_loss, take_profit=excluded.take_profit, account=excluded.account, notes=excluded.notes";

#[derive(Debug, Serialize, serde::Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct TradeInput {
    pub id: String,
    pub workspace_id: String,
    pub symbol: String,
    pub side: String,
    pub setup: String,
    pub status: String,
    pub date: String,
    #[serde(default)]
    pub exit_date: Option<String>,
    pub entry_time: String,
    pub exit_time: String,
    pub entry_price: f64,
    pub exit_price: f64,
    pub size: f64,
    pub fees: f64,
    #[serde(default)]
    pub contract_size: Option<f64>,
    #[serde(default)]
    pub fx_rate: Option<f64>,
    #[serde(default)]
    pub stop_loss: Option<f64>,
    #[serde(default)]
    pub take_profit: Option<f64>,
    pub account: String,
    #[serde(default)]
    pub notes: Option<String>,
}

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct TradeRecord {
    pub id: String,
    pub workspace_id: String,
    pub symbol: String,
    pub side: String,
    pub setup: String,
    pub status: String,
    pub date: String,
    pub exit_date: Option<String>,
    pub entry_time: String,
    pub exit_time: String,
    pub entry_price: f64,
    pub exit_price: f64,
    pub size: f64,
    pub fees: f64,
    pub contract_size: Option<f64>,
    pub fx_rate: Option<f64>,
    pub stop_loss: Option<f64>,
    pub take_profit: Option<f64>,
    pub account: String,
    pub notes: Option<String>,
}

/// Create the trades table and add columns introduced after the first
/// release. Safe to call repeatedly.
fn ensure_schema(conn: &Connection) -> Result<(), String> {
    conn.execute(SCHEMA, []).map_err(|e| e.to_string())?;

    let existing = {
        let mut stmt = conn.prepare("PRAGMA table_info(trades)").map_err(|e| e.to_string())?;
        let columns = stmt
            .query_map([], |row| row.get::<_, String>(1))
            .map_err(|e| e.to_string())?;
        let mut names = Vec::new();
        for column in columns {
            names.push(column.map_err(|e| e.to_string())?);
        }
        names
    };

    // Columns added after the first release. Each migration is additive and
    // safe to run against an existing database.
    let migrations: [(&str, &str); 4] = [
        ("workspace_id", "ALTER TABLE trades ADD COLUMN workspace_id TEXT NOT NULL DEFAULT 'ws-personal'"),
        ("exit_date", "ALTER TABLE trades ADD COLUMN exit_date TEXT"),
        ("contract_size", "ALTER TABLE trades ADD COLUMN contract_size REAL"),
        ("fx_rate", "ALTER TABLE trades ADD COLUMN fx_rate REAL"),
    ];

    for (column, sql) in migrations {
        if !existing.iter().any(|name| name == column) {
            conn.execute(sql, []).map_err(|e| e.to_string())?;
        }
    }

    Ok(())
}

fn upsert_trade(conn: &Connection, trade: &TradeInput) -> Result<(), String> {
    conn.execute(
        UPSERT_TRADE,
        params![
            &trade.id,
            &trade.workspace_id,
            &trade.symbol,
            &trade.side,
            &trade.setup,
            &trade.status,
            &trade.date,
            trade.exit_date.as_deref(),
            &trade.entry_time,
            &trade.exit_time,
            trade.entry_price,
            trade.exit_price,
            trade.size,
            trade.fees,
            trade.contract_size,
            trade.fx_rate,
            trade.stop_loss,
            trade.take_profit,
            &trade.account,
            trade.notes.as_deref(),
        ],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
fn init_db(state: tauri::State<'_, AppState>) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    ensure_schema(&conn)
}

#[tauri::command]
fn save_trade(state: tauri::State<'_, AppState>, trade: TradeInput) -> Result<String, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    ensure_schema(&conn)?;
    upsert_trade(&conn, &trade)?;
    Ok(trade.id.clone())
}

#[tauri::command]
fn update_trade(state: tauri::State<'_, AppState>, trade: TradeInput) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    ensure_schema(&conn)?;
    upsert_trade(&conn, &trade)
}

#[tauri::command]
fn delete_trade(state: tauri::State<'_, AppState>, id: String) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    ensure_schema(&conn)?;
    conn.execute("DELETE FROM trades WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn list_trades(state: tauri::State<'_, AppState>) -> Result<Vec<TradeRecord>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    ensure_schema(&conn)?;
    let mut stmt = conn
        .prepare(
            "SELECT id, workspace_id, symbol, side, setup, status, date, exit_date, entry_time, exit_time, entry_price, exit_price, size, fees, contract_size, fx_rate, stop_loss, take_profit, account, notes FROM trades ORDER BY date DESC, entry_time DESC",
        )
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |row| {
            Ok(TradeRecord {
                id: row.get(0)?,
                workspace_id: row.get(1)?,
                symbol: row.get(2)?,
                side: row.get(3)?,
                setup: row.get(4)?,
                status: row.get(5)?,
                date: row.get(6)?,
                exit_date: row.get(7)?,
                entry_time: row.get(8)?,
                exit_time: row.get(9)?,
                entry_price: row.get(10)?,
                exit_price: row.get(11)?,
                size: row.get(12)?,
                fees: row.get(13)?,
                contract_size: row.get(14)?,
                fx_rate: row.get(15)?,
                stop_loss: row.get(16)?,
                take_profit: row.get(17)?,
                account: row.get(18)?,
                notes: row.get(19)?,
            })
        })
        .map_err(|e| e.to_string())?;
    let mut out = Vec::new();
    for row in rows {
        out.push(row.map_err(|e| e.to_string())?);
    }
    Ok(out)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let mut dir = app
                .path()
                .app_data_dir()
                .unwrap_or_else(|_| std::path::PathBuf::from("."));
            let _ = std::fs::create_dir_all(&dir);
            dir.push("traderj.sqlite");
            let conn = Connection::open(dir).map_err(|e| e.to_string())?;
            ensure_schema(&conn)?;
            app.manage(AppState {
                db: Mutex::new(conn),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            greet,
            init_db,
            save_trade,
            update_trade,
            delete_trade,
            list_trades
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
