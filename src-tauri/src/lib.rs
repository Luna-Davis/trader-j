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
)";

const UPSERT_TRADE: &str = "INSERT INTO trades (id, workspace_id, symbol, side, setup, status, date, entry_time, exit_time, entry_price, exit_price, size, fees, stop_loss, take_profit, account, notes) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,?17)
     ON CONFLICT(id) DO UPDATE SET workspace_id=excluded.workspace_id, symbol=excluded.symbol, side=excluded.side, setup=excluded.setup, status=excluded.status, date=excluded.date, entry_time=excluded.entry_time, exit_time=excluded.exit_time, entry_price=excluded.entry_price, exit_price=excluded.exit_price, size=excluded.size, fees=excluded.fees, stop_loss=excluded.stop_loss, take_profit=excluded.take_profit, account=excluded.account, notes=excluded.notes";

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
    pub entry_time: String,
    pub exit_time: String,
    pub entry_price: f64,
    pub exit_price: f64,
    pub size: f64,
    pub fees: f64,
    pub stop_loss: Option<f64>,
    pub take_profit: Option<f64>,
    pub account: String,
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
    pub entry_time: String,
    pub exit_time: String,
    pub entry_price: f64,
    pub exit_price: f64,
    pub size: f64,
    pub fees: f64,
    pub stop_loss: Option<f64>,
    pub take_profit: Option<f64>,
    pub account: String,
    pub notes: Option<String>,
}

/// Create the trades table and add columns introduced after the first
/// release. Safe to call repeatedly.
fn ensure_schema(conn: &Connection) -> Result<(), String> {
    conn.execute(SCHEMA, []).map_err(|e| e.to_string())?;

    let has_workspace_id = {
        let mut stmt = conn.prepare("PRAGMA table_info(trades)").map_err(|e| e.to_string())?;
        let columns = stmt
            .query_map([], |row| row.get::<_, String>(1))
            .map_err(|e| e.to_string())?;
        let mut found = false;
        for column in columns {
            if column.map_err(|e| e.to_string())? == "workspace_id" {
                found = true;
            }
        }
        found
    };

    if !has_workspace_id {
        conn.execute(
            "ALTER TABLE trades ADD COLUMN workspace_id TEXT NOT NULL DEFAULT 'ws-personal'",
            [],
        )
        .map_err(|e| e.to_string())?;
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
            &trade.entry_time,
            &trade.exit_time,
            trade.entry_price,
            trade.exit_price,
            trade.size,
            trade.fees,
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
            "SELECT id, workspace_id, symbol, side, setup, status, date, entry_time, exit_time, entry_price, exit_price, size, fees, stop_loss, take_profit, account, notes FROM trades ORDER BY date DESC, entry_time DESC",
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
                entry_time: row.get(7)?,
                exit_time: row.get(8)?,
                entry_price: row.get(9)?,
                exit_price: row.get(10)?,
                size: row.get(11)?,
                fees: row.get(12)?,
                stop_loss: row.get(13)?,
                take_profit: row.get(14)?,
                account: row.get(15)?,
                notes: row.get(16)?,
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
