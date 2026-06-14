use std::sync::Arc;

use tauri::State;

use crate::effects::{camera::CameraConfig, cursor::CursorEffectConfig, zoom::ZoomConfig};
use crate::timeline::{
    analyzer::TimelineAnalysis,
    event::Keyframe,
    track::{Track, TrackType},
    TimelineEvent,
};

#[tauri::command]
pub async fn analyze_timeline(
    recording_id: String,
    cursor_data: Vec<crate::capture::input::CursorEvent>,
    duration: f64,
    width: u32,
    height: u32,
) -> Result<TimelineAnalysis, String> {
    let analyzer = crate::timeline::analyzer::TimelineAnalyzer::new();
    let analysis = analyzer.analyze(&cursor_data, duration, width, height);
    Ok(analysis)
}

#[tauri::command]
pub async fn get_timeline(
    _state: State<'_, Arc<crate::AppState>>,
    _recording_id: String,
) -> Result<Vec<Track>, String> {
    // TODO: Load from database
    Ok(vec![
        Track {
            id: "track-video".into(),
            name: "Video".into(),
            track_type: TrackType::Video,
            events: vec![],
            visible: true,
            locked: false,
            order: 0,
        },
        Track {
            id: "track-audio".into(),
            name: "Audio".into(),
            track_type: TrackType::Audio,
            events: vec![],
            visible: true,
            locked: false,
            order: 1,
        },
        Track {
            id: "track-cursor".into(),
            name: "Cursor".into(),
            track_type: TrackType::Cursor,
            events: vec![],
            visible: true,
            locked: false,
            order: 2,
        },
        Track {
            id: "track-effects".into(),
            name: "Effects".into(),
            track_type: TrackType::Effects,
            events: vec![],
            visible: true,
            locked: false,
            order: 3,
        },
    ])
}

#[tauri::command]
pub async fn update_timeline(
    _state: State<'_, Arc<crate::AppState>>,
    _tracks: Vec<Track>,
) -> Result<(), String> {
    Ok(())
}

#[tauri::command]
pub async fn generate_keyframes(
    _analysis: TimelineAnalysis,
    zoom_config: Option<ZoomConfig>,
    _camera_config: Option<CameraConfig>,
    _cursor_config: Option<CursorConfig>,
) -> Result<Vec<Keyframe>, String> {
    let zoom = zoom_config.unwrap_or_default();
    let mut keyframes = Vec::new();

    for (i, click) in _analysis.clicks.iter().enumerate() {
        let region = zoom.calculate_region(click.x, click.y, 1920.0, 1080.0);
        keyframes.push(Keyframe {
            id: uuid::Uuid::new_v4().to_string(),
            timestamp: click.timestamp,
            properties: crate::timeline::event::KeyframeProperties {
                x: region.x,
                y: region.y,
                scale: region.scale,
                opacity: 1.0,
            },
            easing: crate::timeline::event::EasingType::EaseInOut,
        });
    }

    Ok(keyframes)
}
