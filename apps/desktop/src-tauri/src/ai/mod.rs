pub mod analyzer;
pub mod transcription;

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AIAnalysisResult {
    pub suggested_zooms: Vec<SuggestedZoom>,
    pub suggested_cuts: Vec<SuggestedCut>,
    pub chapters: Vec<Chapter>,
    pub suggested_title: Option<String>,
    pub silence_segments: Vec<SilenceSegment>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SuggestedZoom {
    pub timestamp: f64,
    pub x: f64,
    pub y: f64,
    pub zoom_factor: f64,
    pub confidence: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SuggestedCut {
    pub start_time: f64,
    pub end_time: f64,
    pub reason: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Chapter {
    pub timestamp: f64,
    pub title: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SilenceSegment {
    pub start_time: f64,
    pub end_time: f64,
    pub duration: f64,
}
