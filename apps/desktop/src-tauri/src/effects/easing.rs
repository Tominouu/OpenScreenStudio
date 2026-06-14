use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EasingParams {
    pub duration: f64,
    pub delay: f64,
    pub easing_type: EasingFunction,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EasingFunction {
    Linear,
    EaseInQuad,
    EaseOutQuad,
    EaseInOutQuad,
    EaseInCubic,
    EaseOutCubic,
    EaseInOutCubic,
    EaseInOutSine,
    Spring { stiffness: f64, damping: f64 },
    Bezier { x1: f64, y1: f64, x2: f64, y2: f64 },
}

impl Default for EasingFunction {
    fn default() -> Self {
        Self::EaseInOutCubic
    }
}

impl EasingFunction {
    /// Apply the easing function to a normalized time value `t` in [0, 1].
    pub fn apply(&self, t: f64) -> f64 {
        let t = t.clamp(0.0, 1.0);
        match self {
            Self::Linear => t,
            Self::EaseInQuad => t * t,
            Self::EaseOutQuad => t * (2.0 - t),
            Self::EaseInOutQuad => {
                if t < 0.5 {
                    2.0 * t * t
                } else {
                    -1.0 + (4.0 - 2.0 * t) * t
                }
            }
            Self::EaseInCubic => t * t * t,
            Self::EaseOutCubic => {
                let t = t - 1.0;
                t * t * t + 1.0
            }
            Self::EaseInOutCubic => {
                if t < 0.5 {
                    4.0 * t * t * t
                } else {
                    let t = 2.0 * t - 2.0;
                    0.5 * t * t * t + 1.0
                }
            }
            Self::EaseInOutSine => 0.5 * (1.0 - (std::f64::consts::PI * t).cos()),
            Self::Spring { stiffness, damping } => {
                // Simple spring: damped harmonic oscillator approximation
                let s = stiffness * 5.0;
                let d = damping * 3.0;
                1.0 - (-d * t).exp() * (s * t).cos()
            }
            Self::Bezier { x1, y1, x2, y2 } => {
                // De Casteljau cubic Bezier approximation
                let t = t;
                let one_minus_t = 1.0 - t;
                let x = 3.0 * one_minus_t * one_minus_t * t * x1
                    + 3.0 * one_minus_t * t * t * x2
                    + t * t * t;
                let y = 3.0 * one_minus_t * one_minus_t * t * y1
                    + 3.0 * one_minus_t * t * t * y2
                    + t * t * t;
                // Sample y at x ≈ t (this is approximate)
                if x < t {
                    y.min(1.0)
                } else {
                    y.max(0.0)
                }
            }
        }
    }

    /// Interpolate between two values using the easing function.
    pub fn interpolate(&self, a: f64, b: f64, t: f64) -> f64 {
        a + (b - a) * self.apply(t)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_linear_easing() {
        let f = EasingFunction::Linear;
        assert!((f.apply(0.0) - 0.0).abs() < 1e-6);
        assert!((f.apply(0.5) - 0.5).abs() < 1e-6);
        assert!((f.apply(1.0) - 1.0).abs() < 1e-6);
    }

    #[test]
    fn test_ease_in_out_cubic() {
        let f = EasingFunction::EaseInOutCubic;
        assert!((f.apply(0.0) - 0.0).abs() < 1e-6);
        assert!((f.apply(0.25) - 0.0625).abs() < 1e-6);
        assert!((f.apply(0.5) - 0.5).abs() < 1e-6);
        assert!((f.apply(0.75) - 0.9375).abs() < 1e-6);
        assert!((f.apply(1.0) - 1.0).abs() < 1e-6);
    }

    #[test]
    fn test_spring_interpolation() {
        let f = EasingFunction::Spring {
            stiffness: 10.0,
            damping: 2.0,
        };
        assert!((f.apply(0.0) - 0.0).abs() < 1e-6);
        assert!((f.apply(1.0) - 1.0).abs() < 1e-2);
    }
}
