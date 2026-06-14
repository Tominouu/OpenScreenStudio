use anyhow::Result;
use serde::{Deserialize, Serialize};
use std::path::Path;

use super::{CaptureSource, RecordingOptions};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScreenCaptureConfig {
    pub width: u32,
    pub height: u32,
    pub fps: u32,
    pub output_path: String,
}

/// Platform-agnostic screen capture interface.
/// Each platform implements its own capture backend.
pub trait ScreenCapturer: Send {
    fn enumerate_sources(&self) -> Result<Vec<CaptureSource>>;
    fn start_capture(&mut self, source: &CaptureSource, options: &RecordingOptions) -> Result<()>;
    fn stop_capture(&mut self) -> Result<()>;
    fn capture_frame(&mut self) -> Result<Option<Vec<u8>>>;
}

// Platform-specific implementations are conditionally compiled.

#[cfg(target_os = "macos")]
mod platform {
    use super::*;

    pub struct MacScreenCapturer;

    impl ScreenCapturer for MacScreenCapturer {
        fn enumerate_sources(&self) -> Result<Vec<CaptureSource>> {
            // macOS: Use Core Graphics / CGDisplayStream
            // For MVP, return primary display
            Ok(vec![CaptureSource {
                id: "screen-0".into(),
                name: "Primary Display".into(),
                kind: super::super::SourceKind::Screen,
                width: 1920,
                height: 1080,
                x: 0,
                y: 0,
            }])
        }

        fn start_capture(
            &mut self,
            _source: &CaptureSource,
            _options: &RecordingOptions,
        ) -> Result<()> {
            // TODO: Implement CGDisplayStream capture
            log::info!("Starting screen capture on macOS");
            Ok(())
        }

        fn stop_capture(&mut self) -> Result<()> {
            log::info!("Stopping screen capture");
            Ok(())
        }

        fn capture_frame(&mut self) -> Result<Option<Vec<u8>>> {
            // TODO: Capture actual frame
            Ok(None)
        }
    }
}

#[cfg(target_os = "macos")]
pub fn create_capturer() -> Box<dyn ScreenCapturer> {
    Box::new(platform::MacScreenCapturer)
}

#[cfg(target_os = "windows")]
mod platform {
    use super::*;

    pub struct WindowsScreenCapturer;

    impl ScreenCapturer for WindowsScreenCapturer {
        fn enumerate_sources(&self) -> Result<Vec<CaptureSource>> {
            // Windows: Use DXGI Output Duplication
            Ok(vec![CaptureSource {
                id: "screen-0".into(),
                name: "Primary Display".into(),
                kind: super::super::SourceKind::Screen,
                width: 1920,
                height: 1080,
                x: 0,
                y: 0,
            }])
        }

        fn start_capture(
            &mut self,
            _source: &CaptureSource,
            _options: &RecordingOptions,
        ) -> Result<()> {
            log::info!("Starting screen capture on Windows");
            Ok(())
        }

        fn stop_capture(&mut self) -> Result<()> {
            log::info!("Stopping screen capture");
            Ok(())
        }

        fn capture_frame(&mut self) -> Result<Option<Vec<u8>>> {
            Ok(None)
        }
    }
}

#[cfg(target_os = "windows")]
pub fn create_capturer() -> Box<dyn ScreenCapturer> {
    Box::new(platform::WindowsScreenCapturer)
}

#[cfg(target_os = "linux")]
mod platform {
    use super::*;

    pub struct LinuxScreenCapturer;

    impl ScreenCapturer for LinuxScreenCapturer {
        fn enumerate_sources(&self) -> Result<Vec<CaptureSource>> {
            // Linux: Use PipeWire / X11 SHM
            Ok(vec![CaptureSource {
                id: "screen-0".into(),
                name: "Primary Display".into(),
                kind: super::super::SourceKind::Screen,
                width: 1920,
                height: 1080,
                x: 0,
                y: 0,
            }])
        }

        fn start_capture(
            &mut self,
            _source: &CaptureSource,
            _options: &RecordingOptions,
        ) -> Result<()> {
            log::info!("Starting screen capture on Linux");
            Ok(())
        }

        fn stop_capture(&mut self) -> Result<()> {
            log::info!("Stopping screen capture");
            Ok(())
        }

        fn capture_frame(&mut self) -> Result<Option<Vec<u8>>> {
            Ok(None)
        }
    }
}

#[cfg(target_os = "linux")]
pub fn create_capturer() -> Box<dyn ScreenCapturer> {
    Box::new(platform::LinuxScreenCapturer)
}

#[cfg(not(any(target_os = "macos", target_os = "windows", target_os = "linux")))]
pub fn create_capturer() -> Box<dyn ScreenCapturer> {
    panic!("Unsupported platform for screen capture");
}
