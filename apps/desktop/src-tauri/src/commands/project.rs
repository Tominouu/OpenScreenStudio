use std::sync::Arc;

use tauri::State;

use crate::db::models::{CreateProjectRequest, Project};

#[tauri::command]
pub async fn create_project(
    state: State<'_, Arc<crate::AppState>>,
    request: CreateProjectRequest,
) -> Result<Project, String> {
    let id = uuid::Uuid::new_v4().to_string();
    let width = request.width.unwrap_or(1920);
    let height = request.height.unwrap_or(1080);
    let fps = request.fps.unwrap_or(60);

    let db = state.db.lock().await;
    db.conn()
        .execute(
            "INSERT INTO projects (id, name, width, height, fps) VALUES (?1, ?2, ?3, ?4, ?5)",
            rusqlite::params![id, request.name, width, height, fps],
        )
        .map_err(|e| e.to_string())?;

    log::info!("Project created: {} ({})", request.name, id);
    Ok(Project {
        id,
        name: request.name,
        width,
        height,
        fps,
        duration: 0.0,
        thumbnail_path: None,
        created_at: chrono::Utc::now().to_rfc3339(),
        updated_at: chrono::Utc::now().to_rfc3339(),
    })
}

#[tauri::command]
pub async fn get_projects(
    state: State<'_, Arc<crate::AppState>>,
) -> Result<Vec<Project>, String> {
    let db = state.db.lock().await;
    let mut stmt = db
        .conn()
        .prepare("SELECT id, name, width, height, fps, duration, thumbnail_path, created_at, updated_at FROM projects ORDER BY updated_at DESC")
        .map_err(|e| e.to_string())?;

    let projects = stmt
        .query_map([], |row| {
            Ok(Project {
                id: row.get(0)?,
                name: row.get(1)?,
                width: row.get(2)?,
                height: row.get(3)?,
                fps: row.get(4)?,
                duration: row.get(5)?,
                thumbnail_path: row.get(6)?,
                created_at: row.get(7)?,
                updated_at: row.get(8)?,
            })
        })
        .map_err(|e| e.to_string())?
        .filter_map(|r| r.ok())
        .collect();

    Ok(projects)
}

#[tauri::command]
pub async fn get_project(
    state: State<'_, Arc<crate::AppState>>,
    id: String,
) -> Result<Project, String> {
    let db = state.db.lock().await;
    db.conn()
        .query_row(
            "SELECT id, name, width, height, fps, duration, thumbnail_path, created_at, updated_at FROM projects WHERE id = ?1",
            rusqlite::params![id],
            |row| {
                Ok(Project {
                    id: row.get(0)?,
                    name: row.get(1)?,
                    width: row.get(2)?,
                    height: row.get(3)?,
                    fps: row.get(4)?,
                    duration: row.get(5)?,
                    thumbnail_path: row.get(6)?,
                    created_at: row.get(7)?,
                    updated_at: row.get(8)?,
                })
            },
        )
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn delete_project(
    state: State<'_, Arc<crate::AppState>>,
    id: String,
) -> Result<(), String> {
    let db = state.db.lock().await;
    db.conn()
        .execute("DELETE FROM projects WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}
