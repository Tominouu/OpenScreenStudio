use serde::{Deserialize, Serialize};

use crate::render::encoder::{OutputFormat, VideoCodec};

use super::presets::{ExportPreset, Platform};

/// Calculate the optimal crop rectangle for a target platform.
/// Given the source dimensions and target platform, compute how to reposition
/// the camera focus to maintain the primary content area.
pub struct SocialCropEngine;

impl SocialCropEngine {
    /// Compute the crop rectangle that best fits the target aspect ratio
    /// while keeping focus on the provided region of interest.
    pub fn compute_crop(
        source_width: u32,
        source_height: u32,
        target: &ExportPreset,
        focus_x: f64,
        focus_y: f64,
        focus_width: f64,
        focus_height: f64,
    ) -> CropResult {
        let target_aspect = target.width as f64 / target.height as f64;
        let source_aspect = source_width as f64 / source_height as f64;

        let (crop_w, crop_h) = if source_aspect > target_aspect {
            // Source is wider: crop horizontally
            let h = source_height as f64;
            let w = h * target_aspect;
            (w, h)
        } else {
            // Source is taller: crop vertically
            let w = source_width as f64;
            let h = w / target_aspect;
            (w, h)
        };

        // Center crop on focus area
        let cx = focus_x + focus_width / 2.0;
        let cy = focus_y + focus_height / 2.0;

        let mut crop_x = cx - crop_w / 2.0;
        let mut crop_y = cy - crop_h / 2.0;

        // Clamp to source bounds
        crop_x = crop_x.clamp(0.0, source_width as f64 - crop_w);
        crop_y = crop_y.clamp(0.0, source_height as f64 - crop_h);

        CropResult {
            x: crop_x as u32,
            y: crop_y as u32,
            width: crop_w as u32,
            height: crop_h as u32,
        }
    }

    /// Get the recommended export settings for a given platform.
    pub fn get_platform_recommendation(
        platform: &Platform,
        source_width: u32,
        source_height: u32,
    ) -> ExportRecommendation {
        let preset = super::presets::get_default_presets()
            .into_iter()
            .find(|p| p.platform as i32 == *platform as i32)
            .unwrap_or_else(|| super::presets::get_default_presets()[0].clone());

        ExportRecommendation {
            preset,
            should_crop: true,
            recommended_codec: VideoCodec::H264,
            recommended_format: OutputFormat::Mp4,
            source_width,
            source_height,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CropResult {
    pub x: u32,
    pub y: u32,
    pub width: u32,
    pub height: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ExportRecommendation {
    pub preset: ExportPreset,
    pub should_crop: bool,
    pub recommended_codec: VideoCodec,
    pub recommended_format: OutputFormat,
    pub source_width: u32,
    pub source_height: u32,
}
