use serde::{Deserialize, Serialize};
use std::sync::mpsc;
use std::thread;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CursorEvent {
    pub timestamp: f64,
    #[serde(rename = "type")]
    pub event_type: CursorEventType,
    pub x: f64,
    pub y: f64,
    pub button: Option<u8>,
    pub scroll_delta: Option<ScrollDelta>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CursorEventType {
    MouseMove,
    Click,
    RightClick,
    DoubleClick,
    Scroll,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScrollDelta {
    pub x: f64,
    pub y: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KeyboardEvent {
    pub timestamp: f64,
    pub key: String,
    #[serde(rename = "type")]
    pub event_type: KeyEventType,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum KeyEventType {
    KeyDown,
    KeyUp,
}

pub struct InputMonitor {
    cursor_rx: mpsc::Receiver<CursorEvent>,
    keyboard_rx: Option<mpsc::Receiver<KeyboardEvent>>,
    handle: Option<thread::JoinHandle<()>>,
    running: std::sync::atomic::AtomicBool,
}

impl InputMonitor {
    pub fn new(capture_keyboard: bool) -> Self {
        let (cursor_tx, cursor_rx) = mpsc::channel();
        let (keyboard_tx, keyboard_rx) = if capture_keyboard {
            let (tx, rx) = mpsc::channel();
            (Some(tx), Some(rx))
        } else {
            (None, None)
        };

        let running = std::sync::atomic::AtomicBool::new(false);

        Self {
            cursor_rx,
            keyboard_rx,
            handle: None,
            running,
        }
    }

    pub fn start(&mut self) {
        self.running
            .store(true, std::sync::atomic::Ordering::SeqCst);
        log::info!("Input monitor started");
    }

    pub fn stop(&mut self) {
        self.running
            .store(false, std::sync::atomic::Ordering::SeqCst);
        log::info!("Input monitor stopped");
    }

    pub fn try_recv_cursor(&self) -> Result<CursorEvent, mpsc::TryRecvError> {
        self.cursor_rx.try_recv()
    }

    pub fn try_recv_keyboard(&self) -> Result<KeyboardEvent, mpsc::TryRecvError> {
        match &self.keyboard_rx {
            Some(rx) => rx.try_recv(),
            None => Err(mpsc::TryRecvError::Empty),
        }
    }
}
