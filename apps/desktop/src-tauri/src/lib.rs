mod capture;
mod commands;
mod db;
mod effects;
mod export;
mod plugins;
mod render;
mod timeline;

use std::sync::Arc;
use tokio::sync::Mutex;
use tauri::Manager;

pub struct AppState {
    pub db: Mutex<db::Database>,
    pub recording: Mutex<Option<capture::RecordingSession>>,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    env_logger::init();

    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .setup(|app| {
            let app_data_dir = app.path().app_data_dir().expect("failed to get app data dir");
            std::fs::create_dir_all(&app_data_dir).ok();

            let db_path = app_data_dir.join("openscreenstudio.db");
            let database = db::Database::new(&db_path).expect("failed to initialize database");
            database.run_migrations().expect("failed to run migrations");

            app.manage(Arc::new(AppState {
                db: Mutex::new(database),
                recording: Mutex::new(None),
            }));

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::recording::start_recording,
            commands::recording::stop_recording,
            commands::recording::pause_recording,
            commands::recording::resume_recording,
            commands::recording::get_available_sources,
            commands::timeline::analyze_timeline,
            commands::timeline::get_timeline,
            commands::timeline::update_timeline,
            commands::timeline::generate_keyframes,
            commands::export::export_video,
            commands::export::get_export_progress,
            commands::export::cancel_export,
            commands::export::get_export_presets,
            commands::project::create_project,
            commands::project::get_projects,
            commands::project::get_project,
            commands::project::delete_project,
            commands::settings::get_setting,
            commands::settings::set_setting,
            commands::settings::get_all_settings,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
