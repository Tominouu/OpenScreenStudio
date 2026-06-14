use std::sync::Arc;

use tauri::State;

use crate::export::presets::{self, ExportPreset};
use crate::export::ExportOptions;

#[tauri::command]
pub async fn export_video(
    state: State<'_, Arc<crate::AppState>>,
    options: ExportOptions,
) -> Result<String, String> {
    let id = uuid::Uuid::new_v4().to_string();

    let db = state.db.lock().await;
    let recording_id = options.recording_id.clone();

    db.conn()
        .execute(
            "INSERT INTO exports (id, project_id, recording_id, format, codec, resolution, preset, file_path, status)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'pending')",
            rusqlite::params![
                id,
                "", // project_id - TODO: pass through
                recording_id,
                format!("{:?}", options.format).to_lowercase(),
                format!("{:?}", options.codec).to_lowercase(),
                format!("{:?}", options.resolution).to_lowercase(),
                options.preset_id,
                options.output_path,
            ],
        )
        .map_err(|e| e.to_string())?;

    log::info!("Export started: {}", id);

    // TODO: Spawn async render task
    Ok(id)
}

#[tauri::command]
pub async fn get_export_progress(
    state: State<'_, Arc<crate::AppState>>,
    export_id: String,
) -> Result<crate::render::pipeline::RenderProgress, String> {
    let _db = state.db.lock().await;
    // TODO: Query export status from database
    Ok(crate::render::pipeline::RenderProgress {
        frames_processed: 0,
        total_frames: 0,
        percentage: 0.0,
        current_stage: crate::render::pipeline::RenderStage::Analyzing,
    })
}

#[tauri::command]
pub async fn cancel_export(
    _state: State<'_, Arc<crate::AppState>>,
    _export_id: String,
) -> Result<(), String> {
    log::info!("Export cancelled: {}", _export_id);
    Ok(())
}

#[tauri::command]
pub async fn get_export_presets() -> Result<Vec<ExportPreset>, String> {
    Ok(presets::get_default_presets())
}
