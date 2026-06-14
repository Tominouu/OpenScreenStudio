use serde::{Deserialize, Serialize};

use super::easing::{EasingFunction, EasingParams};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ZoomConfig {
    pub enabled: bool,
    pub zoom_factor: f64,
    pub duration_secs: f64,
    pub hold_secs: f64,
    pub return_secs: f64,
    pub easing: EasingParams,
    pub min_region_size: f64, // minimum size in pixels for zoom region
}

impl Default for ZoomConfig {
    fn default() -> Self {
        Self {
            enabled: true,
            zoom_factor: 1.5,
            duration_secs: 0.4,
            hold_secs: 1.2,
            return_secs: 0.6,
            easing: EasingParams {
                duration: 0.4,
                delay: 0.0,
                easing_type: EasingFunction::EaseInOutCubic,
            },
            min_region_size: 200.0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ZoomRegion {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    pub scale: f64,
    pub timestamp: f64,
}

impl ZoomConfig {
    /// Calculate the zoom region centered on (cx, cy) within bounds (w, h).
    pub fn calculate_region(&self, cx: f64, cy: f64, w: f64, h: f64) -> ZoomRegion {
        let size = (w.min(h) / self.zoom_factor).max(self.min_region_size);
        let x = (cx - size / 2.0).clamp(0.0, w - size);
        let y = (cy - size / 2.0).clamp(0.0, h - size);

        ZoomRegion {
            x,
            y,
            width: size,
            height: size,
            scale: self.zoom_factor,
            timestamp: 0.0,
        }
    }
}
