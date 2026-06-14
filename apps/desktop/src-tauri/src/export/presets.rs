use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ExportPreset {
    pub id: String,
    pub name: String,
    pub platform: Platform,
    pub width: u32,
    pub height: u32,
    pub fps: u32,
    pub codec: String,
    pub format: String,
    pub bitrate: u32,
    pub crop: Option<CropRect>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CropRect {
    pub x: u32,
    pub y: u32,
    pub width: u32,
    pub height: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Platform {
    YouTube,
    TikTok,
    Shorts,
    InstagramReel,
    LinkedIn,
    Custom,
}

impl Platform {
    pub fn label(&self) -> &str {
        match self {
            Self::YouTube => "YouTube",
            Self::TikTok => "TikTok",
            Self::Shorts => "YouTube Shorts",
            Self::InstagramReel => "Instagram Reel",
            Self::LinkedIn => "LinkedIn",
            Self::Custom => "Custom",
        }
    }
}

pub fn get_default_presets() -> Vec<ExportPreset> {
    vec![
        ExportPreset {
            id: "youtube-16-9".into(),
            name: "YouTube 16:9".into(),
            platform: Platform::YouTube,
            width: 1920,
            height: 1080,
            fps: 60,
            codec: "h264".into(),
            format: "mp4".into(),
            bitrate: 20_000_000,
            crop: None,
        },
        ExportPreset {
            id: "tiktok-9-16".into(),
            name: "TikTok 9:16".into(),
            platform: Platform::TikTok,
            width: 1080,
            height: 1920,
            fps: 60,
            codec: "h264".into(),
            format: "mp4".into(),
            bitrate: 15_000_000,
            crop: Some(CropRect {
                x: 0,
                y: 0,
                width: 1080,
                height: 1920,
            }),
        },
        ExportPreset {
            id: "shorts-9-16".into(),
            name: "YouTube Shorts 9:16".into(),
            platform: Platform::Shorts,
            width: 1080,
            height: 1920,
            fps: 60,
            codec: "h264".into(),
            format: "mp4".into(),
            bitrate: 15_000_000,
            crop: None,
        },
        ExportPreset {
            id: "instagram-reel-9-16".into(),
            name: "Instagram Reel 9:16".into(),
            platform: Platform::InstagramReel,
            width: 1080,
            height: 1920,
            fps: 60,
            codec: "h264".into(),
            format: "mp4".into(),
            bitrate: 12_000_000,
            crop: None,
        },
        ExportPreset {
            id: "linkedin-1-1".into(),
            name: "LinkedIn 1:1".into(),
            platform: Platform::LinkedIn,
            width: 1080,
            height: 1080,
            fps: 30,
            codec: "h264".into(),
            format: "mp4".into(),
            bitrate: 8_000_000,
            crop: Some(CropRect {
                x: 0,
                y: 0,
                width: 1080,
                height: 1080,
            }),
        },
    ]
}
