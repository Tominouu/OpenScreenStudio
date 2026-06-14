use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TranscriptionSegment {
    pub start: f64,
    pub end: f64,
    pub text: String,
    pub confidence: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TranscriptionResult {
    pub segments: Vec<TranscriptionSegment>,
    pub language: String,
    pub duration: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SubtitleEntry {
    pub index: u32,
    pub start: String, // SRT timestamp format: HH:MM:SS,mmm
    pub end: String,
    pub text: String,
}

/// Convert transcription segments to SRT format.
pub fn segments_to_srt(segments: &[TranscriptionSegment]) -> String {
    let mut srt = String::new();

    for (i, seg) in segments.iter().enumerate() {
        let start = seconds_to_srt_time(seg.start);
        let end = seconds_to_srt_time(seg.end);
        srt.push_str(&format!(
            "{}\n{} --> {}\n{}\n\n",
            i + 1,
            start,
            end,
            seg.text.trim()
        ));
    }

    srt
}

fn seconds_to_srt_time(secs: f64) -> String {
    let total_ms = (secs * 1000.0).round() as u64;
    let hours = total_ms / 3_600_000;
    let minutes = (total_ms % 3_600_000) / 60_000;
    let seconds = (total_ms % 60_000) / 1000;
    let millis = total_ms % 1000;

    format!("{:02}:{:02}:{:02},{:03}", hours, minutes, seconds, millis)
}

/// Available transcription backends.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TranscriptionBackend {
    WhisperCpp,
    OpenAI,
    Local,
}

impl Default for TranscriptionBackend {
    fn default() -> Self {
        Self::WhisperCpp
    }
}
