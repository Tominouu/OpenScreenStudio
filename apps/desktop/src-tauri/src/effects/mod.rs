pub mod camera;
pub mod cursor;
pub mod easing;
pub mod zoom;

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EffectConfig {
    pub zoom: Option<zoom::ZoomConfig>,
    pub cursor: Option<cursor::CursorEffectConfig>,
    pub camera: Option<camera::CameraConfig>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EffectOutput {
    pub frame_index: u64,
    pub image_data: Vec<u8>,
    pub effects_applied: Vec<String>,
}
