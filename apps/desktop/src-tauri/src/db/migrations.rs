use anyhow::Result;
use rusqlite::Connection;

const MIGRATIONS: &[&str] = &[
    // Version 1: Core tables
    r#"
    CREATE TABLE IF NOT EXISTS schema_version (
        version INTEGER PRIMARY KEY,
        applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );"#,
    r#"
    CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        width INTEGER NOT NULL,
        height INTEGER NOT NULL,
        fps INTEGER NOT NULL DEFAULT 60,
        duration REAL NOT NULL DEFAULT 0,
        thumbnail_path TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );"#,
    r#"
    CREATE TABLE IF NOT EXISTS recordings (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        file_path TEXT NOT NULL,
        audio_path TEXT,
        cursor_data_path TEXT NOT NULL,
        keyboard_data_path TEXT,
        width INTEGER NOT NULL,
        height INTEGER NOT NULL,
        fps INTEGER NOT NULL,
        duration REAL NOT NULL,
        source_type TEXT NOT NULL CHECK(source_type IN ('screen', 'window', 'region')),
        source_id TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );"#,
    r#"
    CREATE TABLE IF NOT EXISTS tracks (
        id TEXT PRIMARY KEY,
        recording_id TEXT NOT NULL REFERENCES recordings(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        track_type TEXT NOT NULL CHECK(track_type IN ('video','audio','cursor','effects','captions')),
        order_index INTEGER NOT NULL DEFAULT 0,
        visible INTEGER NOT NULL DEFAULT 1,
        locked INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );"#,
    r#"
    CREATE TABLE IF NOT EXISTS timeline_events (
        id TEXT PRIMARY KEY,
        recording_id TEXT NOT NULL REFERENCES recordings(id) ON DELETE CASCADE,
        track_id TEXT NOT NULL,
        event_type TEXT NOT NULL,
        timestamp REAL NOT NULL,
        duration REAL NOT NULL DEFAULT 0,
        data TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );"#,
    r#"
    CREATE TABLE IF NOT EXISTS exports (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        recording_id TEXT REFERENCES recordings(id) ON DELETE SET NULL,
        format TEXT NOT NULL CHECK(format IN ('mp4','mov','gif')),
        codec TEXT CHECK(codec IN ('h264','h265','av1')),
        resolution TEXT NOT NULL CHECK(resolution IN ('1080p','1440p','4k')),
        preset TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_size INTEGER NOT NULL DEFAULT 0,
        duration REAL NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','processing','completed','failed')),
        error_message TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        completed_at TEXT
    );"#,
    r#"
    CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );"#,
    // Version 2: Indexes
    r#"
    CREATE INDEX IF NOT EXISTS idx_recordings_project_id ON recordings(project_id);
    CREATE INDEX IF NOT EXISTS idx_timeline_events_recording_id ON timeline_events(recording_id);
    CREATE INDEX IF NOT EXISTS idx_exports_project_id ON exports(project_id);
    "#,
];

pub fn run(conn: &Connection) -> Result<()> {
    let current_version: i32 = conn
        .query_row(
            "SELECT COALESCE(MAX(version), 0) FROM schema_version",
            [],
            |row| row.get(0),
        )
        .unwrap_or(0);

    for (i, migration) in MIGRATIONS.iter().enumerate() {
        let version = (i + 1) as i32;
        if version > current_version {
            conn.execute_batch(migration)?;
            conn.execute(
                "INSERT INTO schema_version (version) VALUES (?1)",
                rusqlite::params![version],
            )?;
            log::info!("Applied migration v{}", version);
        }
    }

    Ok(())
}
