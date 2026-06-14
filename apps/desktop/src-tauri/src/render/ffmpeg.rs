use anyhow::Result;
use std::path::Path;
use std::process::Command;

use super::encoder::EncodeConfig;

pub struct FFmpegWrapper;

impl FFmpegWrapper {
    /// Build an FFmpeg command for encoding a video.
    /// Input: raw video frames (or pre-recorded file)
    /// Output: encoded video file
    pub fn build_encode_command(
        input: &Path,
        output: &Path,
        config: &EncodeConfig,
    ) -> Command {
        let mut cmd = Command::new("ffmpeg");

        cmd.args(["-y", "-hide_banner", "-loglevel", "error"]);

        // Input
        cmd.arg("-i").arg(input);

        // Video codec
        let codec = if config.gpu_acceleration {
            config.codec.ffmpeg_gpu_codec_name()
        } else {
            config.codec.ffmpeg_codec_name()
        };
        cmd.args(["-c:v", codec]);

        // Resolution
        cmd.args([
            "-vf",
            &format!("scale={}:{}", config.width, config.height),
        ]);

        // Bitrate
        cmd.args(["-b:v", &format!("{}", config.bitrate)]);

        // FPS
        cmd.args(["-r", &format!("{}", config.fps)]);

        // Preset
        let preset = match config.preset {
            super::encoder::EncoderPreset::Ultrafast => "ultrafast",
            super::encoder::EncoderPreset::Fast => "fast",
            super::encoder::EncoderPreset::Medium => "medium",
            super::encoder::EncoderPreset::Slow => "slow",
            super::encoder::EncoderPreset::Veryslow => "veryslow",
        };
        cmd.args(["-preset", preset]);

        // Pixel format
        cmd.args(["-pix_fmt", "yuv420p"]);

        // Output
        cmd.arg(output);

        cmd
    }

    /// Build command for compositing frames into a video.
    pub fn build_image_sequence_command(
        image_pattern: &str,
        output: &Path,
        config: &EncodeConfig,
    ) -> Command {
        let mut cmd = Command::new("ffmpeg");

        cmd.args(["-y", "-hide_banner", "-loglevel", "error"]);

        // Input: image sequence
        cmd.args(["-framerate", &format!("{}", config.fps)]);
        cmd.arg("-i").arg(image_pattern);

        let codec = if config.gpu_acceleration {
            config.codec.ffmpeg_gpu_codec_name()
        } else {
            config.codec.ffmpeg_codec_name()
        };
        cmd.args(["-c:v", codec]);
        cmd.args(["-b:v", &format!("{}", config.bitrate)]);
        cmd.args(["-pix_fmt", "yuv420p"]);
        cmd.arg(output);

        cmd
    }

    /// Check if FFmpeg is available on the system.
    pub fn check_available() -> bool {
        Command::new("ffmpeg")
            .arg("-version")
            .output()
            .is_ok()
    }

    /// Get the installed FFmpeg version.
    pub fn version() -> Result<String> {
        let output = Command::new("ffmpeg")
            .arg("-version")
            .output()?;
        let version = String::from_utf8_lossy(&output.stdout).to_string();
        Ok(version.lines().next().unwrap_or("unknown").to_string())
    }
}
