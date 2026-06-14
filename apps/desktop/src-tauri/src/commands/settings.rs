use std::collections::HashMap;
use std::sync::Arc;

use tauri::State;

#[tauri::command]
pub async fn get_setting(
    state: State<'_, Arc<crate::AppState>>,
    key: String,
) -> Result<String, String> {
    let db = state.db.lock().await;
    db.conn()
        .query_row(
            "SELECT value FROM settings WHERE key = ?1",
            rusqlite::params![key],
            |row| row.get::<_, String>(0),
        )
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn set_setting(
    state: State<'_, Arc<crate::AppState>>,
    key: String,
    value: String,
) -> Result<(), String> {
    let db = state.db.lock().await;
    db.conn()
        .execute(
            "INSERT INTO settings (key, value, updated_at) VALUES (?1, ?2, datetime('now'))
             ON CONFLICT(key) DO UPDATE SET value = ?2, updated_at = datetime('now')",
            rusqlite::params![key, value],
        )
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub async fn get_all_settings(
    state: State<'_, Arc<crate::AppState>>,
) -> Result<HashMap<String, String>, String> {
    let db = state.db.lock().await;
    let mut stmt = db
        .conn()
        .prepare("SELECT key, value FROM settings")
        .map_err(|e| e.to_string())?;

    let settings = stmt
        .query_map([], |row| {
            Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?))
        })
        .map_err(|e| e.to_string())?
        .filter_map(|r| r.ok())
        .collect();

    Ok(settings)
}
