use serde::{Deserialize, Serialize};

use super::easing::EasingFunction;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CameraConfig {
    pub enabled: bool,
    pub interpolation: InterpolationMethod,
    pub spring_stiffness: f64,
    pub spring_damping: f64,
    pub pan_smoothness: f64,
}

impl Default for CameraConfig {
    fn default() -> Self {
        Self {
            enabled: true,
            interpolation: InterpolationMethod::Spring,
            spring_stiffness: 100.0,
            spring_damping: 10.0,
            pan_smoothness: 0.5,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum InterpolationMethod {
    Bezier,
    Spring,
    Cubic,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CameraState {
    pub x: f64,
    pub y: f64,
    pub scale: f64,
    pub rotation: f64,
}

impl CameraState {
    pub fn interpolate(&self, target: &CameraState, t: f64, method: &InterpolationMethod) -> Self {
        let easing = match method {
            InterpolationMethod::Bezier => EasingFunction::Bezier {
                x1: 0.42,
                y1: 0.0,
                x2: 0.58,
                y2: 1.0,
            },
            InterpolationMethod::Spring => EasingFunction::Spring {
                stiffness: 100.0,
                damping: 10.0,
            },
            InterpolationMethod::Cubic => EasingFunction::EaseInOutCubic,
        };

        Self {
            x: easing.interpolate(self.x, target.x, t),
            y: easing.interpolate(self.y, target.y, t),
            scale: easing.interpolate(self.scale, target.scale, t),
            rotation: easing.interpolate(self.rotation, target.rotation, t),
        }
    }
}
