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

#[derive(Debug, Serialize, serde::Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct TradeInput {
    pub id: String,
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

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
fn init_db(state: tauri::State<'_, AppState>) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(SCHEMA, []).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn save_trade(state: tauri::State<'_, AppState>, trade: TradeInput) -> Result<String, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(SCHEMA, []).map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO trades (id, symbol, side, setup, status, date, entry_time, exit_time, entry_price, exit_price, size, fees, stop_loss, take_profit, account, notes) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16)
         ON CONFLICT(id) DO UPDATE SET symbol=excluded.symbol, side=excluded.side, setup=excluded.setup, status=excluded.status, date=excluded.date, entry_time=excluded.entry_time, exit_time=excluded.exit_time, entry_price=excluded.entry_price, exit_price=excluded.exit_price, size=excluded.size, fees=excluded.fees, stop_loss=excluded.stop_loss, take_profit=excluded.take_profit, account=excluded.account, notes=excluded.notes",
        params![
            trade.id,
            trade.symbol,
            trade.side,
            trade.setup,
            trade.status,
            trade.date,
            trade.entry_time,
            trade.exit_time,
            trade.entry_price,
            trade.exit_price,
            trade.size,
            trade.fees,
            trade.stop_loss,
            trade.take_profit,
            trade.account,
            trade.notes,
        ],
    )
    .map_err(|e| e.to_string())?;
    Ok(trade.id.clone())
}

#[tauri::command]
fn list_trades(state: tauri::State<'_, AppState>) -> Result<Vec<TradeRecord>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(SCHEMA, []).map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare(
            "SELECT id, symbol, side, setup, status, date, entry_time, exit_time, entry_price, exit_price, size, fees, stop_loss, take_profit, account, notes FROM trades ORDER BY date DESC, entry_time DESC",
        )
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |row| {
            Ok(TradeRecord {
                id: row.get(0)?,
                symbol: row.get(1)?,
                side: row.get(2)?,
                setup: row.get(3)?,
                status: row.get(4)?,
                date: row.get(5)?,
                entry_time: row.get(6)?,
                exit_time: row.get(7)?,
                entry_price: row.get(8)?,
                exit_price: row.get(9)?,
                size: row.get(10)?,
                fees: row.get(11)?,
                stop_loss: row.get(12)?,
                take_profit: row.get(13)?,
                account: row.get(14)?,
                notes: row.get(15)?,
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
            let _ = conn.execute(SCHEMA, []);
            app.manage(AppState {
                db: Mutex::new(conn),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![greet, init_db, save_trade, list_trades])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
