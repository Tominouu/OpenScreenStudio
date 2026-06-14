use std::sync::Arc;
use tokio::sync::Mutex;

use crate::effects::{camera::CameraConfig, cursor::CursorEffectConfig, zoom::ZoomConfig};
use crate::timeline::analyzer::TimelineAnalysis;
use crate::timeline::event::Keyframe;

use super::encoder::EncodeConfig;

pub struct RenderPipeline {
    state: Arc<Mutex<PipelineState>>,
}

struct PipelineState {
    frames_processed: u64,
    total_frames: u64,
    is_running: bool,
}

#[derive(Debug, Clone)]
pub struct RenderConfig {
    pub zoom: ZoomConfig,
    pub cursor: CursorEffectConfig,
    pub camera: CameraConfig,
    pub encode: EncodeConfig,
    pub width: u32,
    pub height: u32,
    pub fps: u32,
}

#[derive(Debug, Clone)]
pub struct RenderProgress {
    pub frames_processed: u64,
    pub total_frames: u64,
    pub percentage: f64,
    pub current_stage: RenderStage,
}

#[derive(Debug, Clone)]
pub enum RenderStage {
    Analyzing,
    ApplyingEffects,
    Encoding,
    Muxing,
    Complete,
}

impl RenderPipeline {
    pub fn new() -> Self {
        Self {
            state: Arc::new(Mutex::new(PipelineState {
                frames_processed: 0,
                total_frames: 0,
                is_running: false,
            })),
        }
    }

    /// Process a single frame through the pipeline.
    /// Applies zoom, camera movement, cursor effects, etc.
    pub async fn process_frame(
        &self,
        frame: &[u8],
        timestamp: f64,
        config: &RenderConfig,
        keyframes: &[Keyframe],
    ) -> Result<Vec<u8>, String> {
        // 1. Interpolate camera state from keyframes
        let camera_state = self.interpolate_camera(timestamp, keyframes, config);

        // 2. Apply zoom based on camera state
        let zoomed_frame = self.apply_zoom(frame, &camera_state, config);

        // 3. Overlay cursor effects
        let final_frame = self.apply_cursor_effects(zoomed_frame.as_deref().unwrap_or(frame), config);

        // Update progress
        let mut state = self.state.lock().await;
        state.frames_processed += 1;

        Ok(final_frame)
    }

    fn interpolate_camera(
        &self,
        timestamp: f64,
        keyframes: &[Keyframe],
        config: &RenderConfig,
    ) -> crate::effects::camera::CameraState {
        if keyframes.is_empty() {
            return crate::effects::camera::CameraState {
                x: 0.0,
                y: 0.0,
                scale: 1.0,
                rotation: 0.0,
            };
        }

        // Find surrounding keyframes
        let prev = keyframes.iter().rev().find(|k| k.timestamp <= timestamp);
        let next = keyframes.iter().find(|k| k.timestamp >= timestamp);

        match (prev, next) {
            (Some(p), Some(n)) if p.id != n.id => {
                let duration = n.timestamp - p.timestamp;
                if duration > 0.0 {
                    let t = ((timestamp - p.timestamp) / duration).clamp(0.0, 1.0);
                    let eased_t = p.easing.apply(t);

                    crate::effects::camera::CameraState {
                        x: p.properties.x + (n.properties.x - p.properties.x) * eased_t,
                        y: p.properties.y + (n.properties.y - p.properties.y) * eased_t,
                        scale: p.properties.scale + (n.properties.scale - p.properties.scale) * eased_t,
                        rotation: 0.0,
                    }
                } else {
                    crate::effects::camera::CameraState {
                        x: p.properties.x,
                        y: p.properties.y,
                        scale: p.properties.scale,
                        rotation: 0.0,
                    }
                }
            }
            (Some(p), None) => crate::effects::camera::CameraState {
                x: p.properties.x,
                y: p.properties.y,
                scale: p.properties.scale,
                rotation: 0.0,
            },
            (None, Some(n)) => crate::effects::camera::CameraState {
                x: n.properties.x,
                y: n.properties.y,
                scale: n.properties.scale,
                rotation: 0.0,
            },
            (None, None) => crate::effects::camera::CameraState {
                x: 0.0,
                y: 0.0,
                scale: 1.0,
                rotation: 0.0,
            },
        }
    }

    fn apply_zoom(
        &self,
        _frame: &[u8],
        _camera: &crate::effects::camera::CameraState,
        _config: &RenderConfig,
    ) -> Option<Vec<u8>> {
        // TODO: Implement actual frame scaling with interpolation
        None
    }

    fn apply_cursor_effects(
        &self,
        frame: &[u8],
        _config: &RenderConfig,
    ) -> Vec<u8> {
        // TODO: Overlay cursor halo, click animations
        frame.to_vec()
    }

    pub async fn get_progress(&self) -> RenderProgress {
        let state = self.state.lock().await;
        RenderProgress {
            frames_processed: state.frames_processed,
            total_frames: state.total_frames,
            percentage: if state.total_frames > 0 {
                state.frames_processed as f64 / state.total_frames as f64 * 100.0
            } else {
                0.0
            },
            current_stage: RenderStage::ApplyingEffects,
        }
    }
}
