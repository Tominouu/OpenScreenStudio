use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Project {
    pub id: String,
    pub name: String,
    pub width: i32,
    pub height: i32,
    pub fps: i32,
    pub duration: f64,
    pub thumbnail_path: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CreateProjectRequest {
    pub name: String,
    pub width: Option<i32>,
    pub height: Option<i32>,
    pub fps: Option<i32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Recording {
    pub id: String,
    pub project_id: String,
    pub file_path: String,
    pub audio_path: Option<String>,
    pub cursor_data_path: String,
    pub keyboard_data_path: Option<String>,
    pub width: i32,
    pub height: i32,
    pub fps: i32,
    pub duration: f64,
    pub source_type: String,
    pub source_id: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Track {
    pub id: String,
    pub recording_id: String,
    pub name: String,
    pub track_type: String,
    pub order_index: i32,
    pub visible: bool,
    pub locked: bool,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TimelineEvent {
    pub id: String,
    pub recording_id: String,
    pub track_id: String,
    pub event_type: String,
    pub timestamp: f64,
    pub duration: f64,
    pub data: String,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Export {
    pub id: String,
    pub project_id: String,
    pub recording_id: Option<String>,
    pub format: String,
    pub codec: Option<String>,
    pub resolution: String,
    pub preset: String,
    pub file_path: String,
    pub file_size: i64,
    pub duration: f64,
    pub status: String,
    pub error_message: Option<String>,
    pub created_at: String,
    pub completed_at: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Setting {
    pub key: String,
    pub value: String,
}
