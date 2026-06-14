pub mod presets;
pub mod social;

use serde::{Deserialize, Serialize};

use crate::render::encoder::{EncodeConfig, OutputFormat, VideoCodec};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ExportOptions {
    pub recording_id: String,
    pub format: OutputFormat,
    pub codec: VideoCodec,
    pub resolution: ExportResolution,
    pub preset_id: String,
    pub output_path: String,
    pub include_audio: bool,
    pub include_cursor: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ExportResolution {
    P1080,
    P1440,
    P4K,
}

impl ExportResolution {
    pub fn dimensions(&self) -> (u32, u32) {
        match self {
            Self::P1080 => (1920, 1080),
            Self::P1440 => (2560, 1440),
            Self::P4K => (3840, 2160),
        }
    }

    pub fn label(&self) -> &str {
        match self {
            Self::P1080 => "1080p",
            Self::P1440 => "1440p",
            Self::P4K => "4K",
        }
    }
}

impl ExportOptions {
    pub fn to_encode_config(&self) -> EncodeConfig {
        let (width, height) = self.resolution.dimensions();
        EncodeConfig {
            codec: self.codec.clone(),
            format: self.format.clone(),
            width,
            height,
            fps: 60,
            bitrate: match self.codec {
                VideoCodec::H264 => 20_000_000,
                VideoCodec::H265 => 12_000_000,
                VideoCodec::Av1 => 8_000_000,
            },
            preset: crate::render::encoder::EncoderPreset::Medium,
            gpu_acceleration: true,
        }
    }
}
