use serde::{Deserialize, Serialize};

use super::event::{EasingType, Keyframe, KeyframeProperties, TimelineEvent};
use crate::capture::input::CursorEvent;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TimelineAnalysis {
    pub events: Vec<TimelineEvent>,
    pub keyframes: Vec<Keyframe>,
    pub zones: Vec<ZoneOfInterest>,
    pub clicks: Vec<ClickEvent>,
    pub pauses: Vec<PauseSegment>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ZoneOfInterest {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    pub start_time: f64,
    pub end_time: f64,
    pub importance: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClickEvent {
    pub timestamp: f64,
    pub x: f64,
    pub y: f64,
    pub button: u8,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PauseSegment {
    pub start_time: f64,
    pub end_time: f64,
    pub duration: f64,
}

pub struct TimelineAnalyzer;

impl TimelineAnalyzer {
    pub fn new() -> Self {
        Self
    }

    /// Analyze cursor events and video metadata to produce a timeline analysis.
    pub fn analyze(
        &self,
        cursor_events: &[CursorEvent],
        _duration: f64,
        _width: u32,
        _height: u32,
    ) -> TimelineAnalysis {
        let mut events = Vec::new();
        let mut clicks = Vec::new();
        let mut pauses = Vec::new();
        let mut zones = Vec::new();
        let mut keyframes = Vec::new();

        // Convert cursor events to timeline events
        for cursor in cursor_events {
            let event_type = match cursor.event_type {
                crate::capture::input::CursorEventType::MouseMove => {
                    super::event::EventType::MouseMove
                }
                crate::capture::input::CursorEventType::Click => {
                    clicks.push(ClickEvent {
                        timestamp: cursor.timestamp,
                        x: cursor.x,
                        y: cursor.y,
                        button: cursor.button.unwrap_or(1),
                    });
                    super::event::EventType::Click
                }
                crate::capture::input::CursorEventType::RightClick => {
                    super::event::EventType::RightClick
                }
                crate::capture::input::CursorEventType::DoubleClick => {
                    super::event::EventType::DoubleClick
                }
                crate::capture::input::CursorEventType::Scroll => super::event::EventType::Scroll,
            };

            events.push(TimelineEvent {
                id: uuid::Uuid::new_v4().to_string(),
                timestamp: cursor.timestamp,
                duration: 0.0,
                event_type,
                data: serde_json::json!({
                    "x": cursor.x,
                    "y": cursor.y,
                    "button": cursor.button,
                    "scroll_delta": cursor.scroll_delta,
                }),
            });
        }

        // Detect pauses (periods with no mouse movement)
        let mut pause_start = None;
        let mut last_move_time = 0.0;
        let pause_threshold = 2.0; // seconds of no movement = pause

        for cursor in cursor_events {
            if matches!(
                cursor.event_type,
                crate::capture::input::CursorEventType::MouseMove
            ) {
                if let Some(start) = pause_start {
                    if cursor.timestamp - start >= pause_threshold {
                        pauses.push(PauseSegment {
                            start_time: start,
                            end_time: cursor.timestamp,
                            duration: cursor.timestamp - start,
                        });
                    }
                    pause_start = None;
                }
                last_move_time = cursor.timestamp;
            } else if pause_start.is_none() {
                pause_start = Some(cursor.timestamp);
            }
        }

        // Generate keyframes for camera movement based on clicks
        let mut last_keyframe: Option<Keyframe> = None;
        for click in &clicks {
            let kf = Keyframe {
                id: uuid::Uuid::new_v4().to_string(),
                timestamp: click.timestamp,
                properties: KeyframeProperties {
                    x: click.x,
                    y: click.y,
                    scale: 1.5,
                    opacity: 1.0,
                },
                easing: EasingType::EaseInOut,
            };

            if let Some(prev) = &last_keyframe {
                if (kf.timestamp - prev.timestamp).abs() > 0.5 {
                    keyframes.push(kf.clone());
                }
            } else {
                keyframes.push(kf.clone());
            }
            last_keyframe = Some(kf);
        }

        TimelineAnalysis {
            events,
            keyframes,
            zones,
            clicks,
            pauses,
        }
    }
}
