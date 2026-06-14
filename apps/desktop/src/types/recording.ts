export interface CaptureSource {
  id: string;
  name: string;
  kind: 'screen' | 'window' | 'region';
  width: number;
  height: number;
  x: number;
  y: number;
}

export interface RecordingOptions {
  sourceId: string;
  sourceKind: 'screen' | 'window' | 'region';
  fps?: number;
  captureAudio?: boolean;
  captureKeyboard?: boolean;
  outputDir?: string;
}

export interface CursorEvent {
  timestamp: number;
  type: 'mouse_move' | 'click' | 'right_click' | 'double_click' | 'scroll';
  x: number;
  y: number;
  button?: number;
  scrollDelta?: { x: number; y: number };
}

export interface KeyboardEvent {
  timestamp: number;
  key: string;
  type: 'key_down' | 'key_up';
}

export interface RecordingSession {
  id: string;
  isPaused: boolean;
  startTime: number;
  duration: number;
  source: CaptureSource;
}
