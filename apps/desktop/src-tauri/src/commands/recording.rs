use std::sync::Arc;

use tauri::State;

use crate::capture::{
    screen::{self, ScreenCapturer},
    CaptureSource, RecordingOptions, RecordingSession, SourceKind,
};

#[tauri::command]
pub async fn start_recording(
    state: State<'_, Arc<crate::AppState>>,
    options: RecordingOptions,
) -> Result<String, String> {
    let mut recording = state.recording.lock().await;

    if recording.is_some() {
        return Err("Recording already in progress".into());
    }

    let id = uuid::Uuid::new_v4().to_string();
    let output_dir = options
        .output_dir
        .clone()
        .unwrap_or_else(|| std::env::temp_dir().join("openscreenstudio"));

    std::fs::create_dir_all(&output_dir).map_err(|e| e.to_string())?;

    let output_path = output_dir.join(format!("recording_{}.mp4", id));
    let cursor_data_path = output_dir.join(format!("cursor_{}.json", id));
    let keyboard_data_path = if options.capture_keyboard.unwrap_or(false) {
        Some(output_dir.join(format!("keyboard_{}.json", id)))
    } else {
        None
    };

    let session = RecordingSession {
        id: id.clone(),
        options: options.clone(),
        output_path,
        cursor_data_path,
        keyboard_data_path,
        start_time: std::time::Instant::now(),
        is_paused: false,
    };

    // Start screen capture
    let mut capturer = screen::create_capturer();
    let source = CaptureSource {
        id: options.source_id.clone(),
        name: String::new(),
        kind: options.source_kind,
        width: 0,
        height: 0,
        x: 0,
        y: 0,
    };
    capturer.start_capture(&source, &options).map_err(|e| e.to_string())?;

    *recording = Some(session);

    log::info!("Recording started: {}", id);
    Ok(id)
}

#[tauri::command]
pub async fn stop_recording(state: State<'_, Arc<crate::AppState>>) -> Result<String, String> {
    let mut recording = state.recording.lock().await;
    let session = recording.take().ok_or("No recording in progress")?;

    // Stop capture
    let mut capturer = screen::create_capturer();
    capturer.stop_capture().map_err(|e| e.to_string())?;

    log::info!("Recording stopped: {}", session.id);
    Ok(session.id)
}

#[tauri::command]
pub async fn pause_recording(state: State<'_, Arc<crate::AppState>>) -> Result<(), String> {
    let mut recording = state.recording.lock().await;
    match recording.as_mut() {
        Some(session) => {
            session.is_paused = true;
            log::info!("Recording paused");
            Ok(())
        }
        None => Err("No recording in progress".into()),
    }
}

#[tauri::command]
pub async fn resume_recording(state: State<'_, Arc<crate::AppState>>) -> Result<(), String> {
    let mut recording = state.recording.lock().await;
    match recording.as_mut() {
        Some(session) => {
            session.is_paused = false;
            log::info!("Recording resumed");
            Ok(())
        }
        None => Err("No recording in progress".into()),
    }
}

#[tauri::command]
pub async fn get_available_sources() -> Result<Vec<CaptureSource>, String> {
    let capturer = screen::create_capturer();
    capturer.enumerate_sources().map_err(|e| e.to_string())
}
