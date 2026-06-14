use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EncodeConfig {
    pub codec: VideoCodec,
    pub format: OutputFormat,
    pub width: u32,
    pub height: u32,
    pub fps: u32,
    pub bitrate: u32,
    pub preset: EncoderPreset,
    pub gpu_acceleration: bool,
}

impl Default for EncodeConfig {
    fn default() -> Self {
        Self {
            codec: VideoCodec::H264,
            format: OutputFormat::Mp4,
            width: 1920,
            height: 1080,
            fps: 60,
            bitrate: 20_000_000,
            preset: EncoderPreset::Medium,
            gpu_acceleration: true,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum VideoCodec {
    H264,
    H265,
    Av1,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum OutputFormat {
    Mp4,
    Mov,
    Gif,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum EncoderPreset {
    Ultrafast,
    Fast,
    Medium,
    Slow,
    Veryslow,
}

impl VideoCodec {
    pub fn ffmpeg_codec_name(&self) -> &str {
        match self {
            Self::H264 => "libx264",
            Self::H265 => "libx265",
            Self::Av1 => "libsvtav1",
        }
    }

    pub fn ffmpeg_gpu_codec_name(&self) -> &str {
        #[cfg(target_os = "macos")]
        {
            match self {
                Self::H264 => "h264_videotoolbox",
                Self::H265 => "hevc_videotoolbox",
                Self::Av1 => "libsvtav1",
            }
        }
        #[cfg(target_os = "windows")]
        {
            match self {
                Self::H264 => "h264_nvenc",
                Self::H265 => "hevc_nvenc",
                Self::Av1 => "av1_nvenc",
            }
        }
        #[cfg(target_os = "linux")]
        {
            match self {
                Self::H264 => "h264_vaapi",
                Self::H265 => "hevc_vaapi",
                Self::Av1 => "libsvtav1",
            }
        }
        #[cfg(not(any(target_os = "macos", target_os = "windows", target_os = "linux")))]
        {
            self.ffmpeg_codec_name()
        }
    }
}
