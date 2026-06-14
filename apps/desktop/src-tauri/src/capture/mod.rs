pub mod input;
pub mod screen;

use serde::{Deserialize, Serialize};
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CaptureSource {
    pub id: String,
    pub name: String,
    pub kind: SourceKind,
    pub width: u32,
    pub height: u32,
    pub x: i32,
    pub y: i32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SourceKind {
    Screen,
    Window,
    Region,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecordingOptions {
    pub source_id: String,
    pub source_kind: SourceKind,
    pub fps: Option<u32>,
    pub capture_audio: Option<bool>,
    pub capture_keyboard: Option<bool>,
    pub output_dir: Option<PathBuf>,
}

#[derive(Debug)]
pub struct RecordingSession {
    pub id: String,
    pub options: RecordingOptions,
    pub output_path: PathBuf,
    pub cursor_data_path: PathBuf,
    pub keyboard_data_path: Option<PathBuf>,
    pub start_time: std::time::Instant,
    pub is_paused: bool,
}
