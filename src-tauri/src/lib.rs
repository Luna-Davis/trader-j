// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
use rusqlite::{Connection, params};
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
    conversion_pair TEXT,
    conversion_price REAL,
    swap REAL,
    commission REAL,
    initial_stop_loss REAL,
    ticket TEXT,
    session TEXT,
    stop_loss REAL,
    take_profit REAL,
    account TEXT NOT NULL,
    notes TEXT
)";

const NOTIFICATIONS_SCHEMA: &str = "CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    key TEXT NOT NULL UNIQUE,
    enabled INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL
)";

const UPSERT_TRADE: &str = "INSERT INTO trades (id, workspace_id, symbol, side, setup, status, date, exit_date, entry_time, exit_time, entry_price, exit_price, size, fees, contract_size, fx_rate, conversion_pair, conversion_price, swap, commission, initial_stop_loss, ticket, session, stop_loss, take_profit, account, notes) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,?17,?18,?19,?20,?21,?22,?23,?24,?25,?26,?27)
     ON CONFLICT(id) DO UPDATE SET workspace_id=excluded.workspace_id, symbol=excluded.symbol, side=excluded.side, setup=excluded.setup, status=excluded.status, date=excluded.date, exit_date=excluded.exit_date, entry_time=excluded.entry_time, exit_time=excluded.exit_time, entry_price=excluded.entry_price, exit_price=excluded.exit_price, size=excluded.size, fees=excluded.fees, contract_size=excluded.contract_size, fx_rate=excluded.fx_rate, conversion_pair=excluded.conversion_pair, conversion_price=excluded.conversion_price, swap=excluded.swap, commission=excluded.commission, initial_stop_loss=excluded.initial_stop_loss, ticket=excluded.ticket, session=excluded.session, stop_loss=excluded.stop_loss, take_profit=excluded.take_profit, account=excluded.account, notes=excluded.notes";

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
    pub conversion_pair: Option<String>,
    #[serde(default)]
    pub conversion_price: Option<f64>,
    #[serde(default)]
    pub swap: Option<f64>,
    #[serde(default)]
    pub commission: Option<f64>,
    #[serde(default)]
    pub initial_stop_loss: Option<f64>,
    #[serde(default)]
    pub ticket: Option<String>,
    #[serde(default)]
    pub session: Option<String>,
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
    pub conversion_pair: Option<String>,
    pub conversion_price: Option<f64>,
    pub swap: Option<f64>,
    pub commission: Option<f64>,
    pub initial_stop_loss: Option<f64>,
    pub ticket: Option<String>,
    pub session: Option<String>,
    pub stop_loss: Option<f64>,
    pub take_profit: Option<f64>,
    pub account: String,
    pub notes: Option<String>,
}

#[derive(Debug, Serialize, serde::Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct NotificationInput {
    pub id: String,
    pub key: String,
    pub enabled: bool,
    pub updated_at: String,
}

#[derive(Debug, Serialize, serde::Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct NotificationRecord {
    pub id: String,
    pub key: String,
    pub enabled: bool,
    pub updated_at: String,
}

/// Create the trades table and add columns introduced after the first
/// release. Safe to call repeatedly.
fn ensure_schema(conn: &Connection) -> Result<(), String> {
    conn.execute(SCHEMA, []).map_err(|e| e.to_string())?;

    let existing = {
        let mut stmt = conn
            .prepare("PRAGMA table_info(trades)")
            .map_err(|e| e.to_string())?;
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
    let migrations: [(&str, &str); 11] = [
        (
            "workspace_id",
            "ALTER TABLE trades ADD COLUMN workspace_id TEXT NOT NULL DEFAULT 'ws-personal'",
        ),
        ("exit_date", "ALTER TABLE trades ADD COLUMN exit_date TEXT"),
        (
            "contract_size",
            "ALTER TABLE trades ADD COLUMN contract_size REAL",
        ),
        ("fx_rate", "ALTER TABLE trades ADD COLUMN fx_rate REAL"),
        (
            "conversion_pair",
            "ALTER TABLE trades ADD COLUMN conversion_pair TEXT",
        ),
        (
            "conversion_price",
            "ALTER TABLE trades ADD COLUMN conversion_price REAL",
        ),
        ("swap", "ALTER TABLE trades ADD COLUMN swap REAL"),
        (
            "commission",
            "ALTER TABLE trades ADD COLUMN commission REAL",
        ),
        (
            "initial_stop_loss",
            "ALTER TABLE trades ADD COLUMN initial_stop_loss REAL",
        ),
        ("ticket", "ALTER TABLE trades ADD COLUMN ticket TEXT"),
        ("session", "ALTER TABLE trades ADD COLUMN session TEXT"),
    ];

    for (column, sql) in migrations {
        if !existing.iter().any(|name| name == column) {
            conn.execute(sql, []).map_err(|e| e.to_string())?;
        }
    }

    conn.execute(NOTIFICATIONS_SCHEMA, [])
        .map_err(|e| e.to_string())?;

    Ok(())
}

const NOTIFICATION_UPSERT: &str = "INSERT INTO notifications (id, key, enabled, updated_at) VALUES (?1,?2,?3,?4)
     ON CONFLICT(id) DO UPDATE SET key=excluded.key, enabled=excluded.enabled, updated_at=excluded.updated_at";

fn upsert_notification(conn: &Connection, notification: &NotificationInput) -> Result<(), String> {
    conn.execute(
        NOTIFICATION_UPSERT,
        params![
            &notification.id,
            &notification.key,
            notification.enabled as i64,
            &notification.updated_at
        ],
    )
    .map_err(|e| e.to_string())?;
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
            trade.conversion_pair.as_deref(),
            trade.conversion_price,
            trade.swap,
            trade.commission,
            trade.initial_stop_loss,
            trade.ticket.as_deref(),
            trade.session.as_deref(),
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
fn save_notification(
    state: tauri::State<'_, AppState>,
    notification: NotificationInput,
) -> Result<String, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    ensure_schema(&conn)?;
    upsert_notification(&conn, &notification)?;
    Ok(notification.id.clone())
}

#[tauri::command]
fn update_notification(
    state: tauri::State<'_, AppState>,
    notification: NotificationInput,
) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    ensure_schema(&conn)?;
    upsert_notification(&conn, &notification)
}

#[tauri::command]
fn list_notifications(
    state: tauri::State<'_, AppState>,
) -> Result<Vec<NotificationRecord>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    ensure_schema(&conn)?;
    let mut stmt = conn
        .prepare("SELECT id, key, enabled, updated_at FROM notifications ORDER BY key")
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |row| {
            Ok(NotificationRecord {
                id: row.get(0)?,
                key: row.get(1)?,
                enabled: row.get::<_, i64>(2)? != 0,
                updated_at: row.get(3)?,
            })
        })
        .map_err(|e| e.to_string())?;
    let mut out = Vec::new();
    for row in rows {
        out.push(row.map_err(|e| e.to_string())?);
    }
    Ok(out)
}

#[tauri::command]
fn list_trades(state: tauri::State<'_, AppState>) -> Result<Vec<TradeRecord>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    ensure_schema(&conn)?;
    let mut stmt = conn
        .prepare(
            "SELECT id, workspace_id, symbol, side, setup, status, date, exit_date, entry_time, exit_time, entry_price, exit_price, size, fees, contract_size, fx_rate, conversion_pair, conversion_price, swap, commission, initial_stop_loss, ticket, session, stop_loss, take_profit, account, notes FROM trades ORDER BY date DESC, entry_time DESC",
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
                conversion_pair: row.get(16)?,
                conversion_price: row.get(17)?,
                swap: row.get(18)?,
                commission: row.get(19)?,
                initial_stop_loss: row.get(20)?,
                ticket: row.get(21)?,
                session: row.get(22)?,
                stop_loss: row.get(23)?,
                take_profit: row.get(24)?,
                account: row.get(25)?,
                notes: row.get(26)?,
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
        .plugin(tauri_plugin_updater::Builder::new().build())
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
            list_trades,
            save_notification,
            update_notification,
            list_notifications
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample_trade() -> TradeInput {
        TradeInput {
            id: "T-test".into(),
            workspace_id: "ws-personal".into(),
            symbol: "EURUSD".into(),
            side: "Long".into(),
            setup: "Breakout".into(),
            status: "Closed".into(),
            date: "2026-11-03".into(),
            exit_date: Some("2026-11-03".into()),
            entry_time: "09:30".into(),
            exit_time: "10:30".into(),
            entry_price: 1.085,
            exit_price: 1.089,
            size: 1.0,
            fees: 1.2,
            contract_size: Some(100_000.0),
            fx_rate: None,
            conversion_pair: None,
            conversion_price: None,
            swap: Some(-0.5),
            commission: Some(-1.0),
            initial_stop_loss: Some(1.08),
            ticket: None,
            session: Some("London".into()),
            stop_loss: Some(1.08),
            take_profit: Some(1.095),
            account: "Test".into(),
            notes: Some("unit test".into()),
        }
    }

    #[test]
    fn schema_creates_tables_and_migrated_columns() {
        let conn = Connection::open_in_memory().unwrap();
        ensure_schema(&conn).unwrap();

        let columns: Vec<String> = {
            let mut stmt = conn.prepare("PRAGMA table_info(trades)").unwrap();
            let rows = stmt.query_map([], |row| row.get::<_, String>(1)).unwrap();
            rows.map(|row| row.unwrap()).collect()
        };

        for column in [
            "workspace_id",
            "exit_date",
            "contract_size",
            "fx_rate",
            "conversion_pair",
            "conversion_price",
            "swap",
            "commission",
            "initial_stop_loss",
            "ticket",
            "session",
        ] {
            assert!(
                columns.iter().any(|name| name == column),
                "missing column {column}"
            );
        }

        let notification_rows: i64 = conn
            .query_row("SELECT COUNT(*) FROM notifications", [], |row| row.get(0))
            .unwrap();
        assert_eq!(notification_rows, 0);
    }

    #[test]
    fn upsert_trade_inserts_and_updates() {
        let conn = Connection::open_in_memory().unwrap();
        ensure_schema(&conn).unwrap();

        let mut trade = sample_trade();
        upsert_trade(&conn, &trade).unwrap();

        let stored: (String, f64, Option<f64>, Option<String>) = conn
            .query_row(
                "SELECT symbol, size, commission, session FROM trades WHERE id = ?1",
                params![&trade.id],
                |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?)),
            )
            .unwrap();
        assert_eq!(stored.0, "EURUSD");
        assert_eq!(stored.1, 1.0);
        assert_eq!(stored.2, Some(-1.0));
        assert_eq!(stored.3.as_deref(), Some("London"));

        trade.size = 2.0;
        trade.commission = Some(-2.0);
        upsert_trade(&conn, &trade).unwrap();

        let count: i64 = conn
            .query_row("SELECT COUNT(*) FROM trades", [], |row| row.get(0))
            .unwrap();
        assert_eq!(count, 1);

        let size: f64 = conn
            .query_row(
                "SELECT size FROM trades WHERE id = ?1",
                params![&trade.id],
                |row| row.get(0),
            )
            .unwrap();
        assert_eq!(size, 2.0);
    }

    #[test]
    fn upsert_notification_inserts_and_updates() {
        let conn = Connection::open_in_memory().unwrap();
        ensure_schema(&conn).unwrap();

        let mut notification = NotificationInput {
            id: "email_alerts".into(),
            key: "email_alerts".into(),
            enabled: true,
            updated_at: "2026-11-03T00:00:00Z".into(),
        };
        upsert_notification(&conn, &notification).unwrap();

        notification.enabled = false;
        upsert_notification(&conn, &notification).unwrap();

        let enabled: i64 = conn
            .query_row(
                "SELECT enabled FROM notifications WHERE id = ?1",
                params![&notification.id],
                |row| row.get(0),
            )
            .unwrap();
        assert_eq!(enabled, 0);

        let count: i64 = conn
            .query_row("SELECT COUNT(*) FROM notifications", [], |row| row.get(0))
            .unwrap();
        assert_eq!(count, 1);
    }
}
