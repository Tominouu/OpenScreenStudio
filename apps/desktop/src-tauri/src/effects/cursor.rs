use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CursorEffectConfig {
    pub enabled: bool,
    pub halo_radius: f64,
    pub halo_color: String,
    pub click_animation: ClickAnimation,
    pub highlight_circle: bool,
    pub highlight_circle_radius: f64,
    pub wave_on_click: bool,
}

impl Default for CursorEffectConfig {
    fn default() -> Self {
        Self {
            enabled: true,
            halo_radius: 20.0,
            halo_color: "#6366f1".into(),
            click_animation: ClickAnimation::Ripple,
            highlight_circle: true,
            highlight_circle_radius: 15.0,
            wave_on_click: true,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ClickAnimation {
    None,
    Ripple,
    Pulse,
    Flash,
}
