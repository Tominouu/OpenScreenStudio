export interface AppSettings {
  general: GeneralSettings;
  recording: RecordingSettings;
  export: ExportSettings;
  shortcuts: ShortcutSettings;
}

export interface GeneralSettings {
  theme: 'dark' | 'light' | 'system';
  language: string;
  outputDirectory: string;
  autoSave: boolean;
}

export interface RecordingSettings {
  defaultFps: number;
  defaultSource: 'screen' | 'window' | 'region';
  captureAudio: boolean;
  captureKeyboard: boolean;
  showCursorEffects: boolean;
  showKeyboardOverlay: boolean;
}

export interface ExportSettings {
  defaultFormat: 'mp4' | 'mov' | 'gif';
  defaultCodec: 'h264' | 'h265' | 'av1';
  defaultResolution: '1080p' | '1440p' | '4k';
  gpuAcceleration: boolean;
}

export interface ShortcutSettings {
  startStopRecording: string;
  pauseResumeRecording: string;
  toggleOverlay: string;
}
