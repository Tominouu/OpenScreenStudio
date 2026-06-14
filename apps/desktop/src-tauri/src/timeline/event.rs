use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TimelineEvent {
    pub id: String,
    pub timestamp: f64,
    pub duration: f64,
    #[serde(rename = "type")]
    pub event_type: EventType,
    pub data: serde_json::Value,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EventType {
    MouseMove,
    Click,
    RightClick,
    DoubleClick,
    Scroll,
    KeyDown,
    KeyUp,
    RegionChange,
    Pause,
    Zoom,
    CameraMove,
    Effect,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Keyframe {
    pub id: String,
    pub timestamp: f64,
    pub properties: KeyframeProperties,
    pub easing: EasingType,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KeyframeProperties {
    pub x: f64,
    pub y: f64,
    pub scale: f64,
    pub opacity: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EasingType {
    Linear,
    EaseInOut,
    EaseOut,
    EaseIn,
    Spring { stiffness: f64, damping: f64 },
    Bezier { x1: f64, y1: f64, x2: f64, y2: f64 },
}

impl Default for EasingType {
    fn default() -> Self {
        Self::EaseInOut
    }
}
