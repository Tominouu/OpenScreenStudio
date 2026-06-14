import { create } from 'zustand';
import type { AppSettings, GeneralSettings, RecordingSettings, ExportSettings } from '@/types/settings';

const defaultSettings: AppSettings = {
  general: {
    theme: 'dark',
    language: 'en',
    outputDirectory: '~/Videos/OpenScreenStudio',
    autoSave: true,
  },
  recording: {
    defaultFps: 60,
    defaultSource: 'screen',
    captureAudio: true,
    captureKeyboard: false,
    showCursorEffects: true,
    showKeyboardOverlay: false,
  },
  export: {
    defaultFormat: 'mp4',
    defaultCodec: 'h264',
    defaultResolution: '1080p',
    gpuAcceleration: true,
  },
  shortcuts: {
    startStopRecording: 'CmdOrCtrl+Shift+R',
    pauseResumeRecording: 'CmdOrCtrl+Shift+P',
    toggleOverlay: 'CmdOrCtrl+Shift+H',
  },
};

interface SettingsState {
  settings: AppSettings;
  isOpen: boolean;

  updateGeneral: (general: Partial<GeneralSettings>) => void;
  updateRecording: (recording: Partial<RecordingSettings>) => void;
  updateExport: (exportSettings: Partial<ExportSettings>) => void;
  updateShortcuts: (shortcuts: Partial<AppSettings['shortcuts']>) => void;
  resetSettings: () => void;
  setIsOpen: (isOpen: boolean) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: defaultSettings,
  isOpen: false,

  updateGeneral: (general) =>
    set((state) => ({
      settings: {
        ...state.settings,
        general: { ...state.settings.general, ...general },
      },
    })),

  updateRecording: (recording) =>
    set((state) => ({
      settings: {
        ...state.settings,
        recording: { ...state.settings.recording, ...recording },
      },
    })),

  updateExport: (exportSettings) =>
    set((state) => ({
      settings: {
        ...state.settings,
        export: { ...state.settings.export, ...exportSettings },
      },
    })),

  updateShortcuts: (shortcuts) =>
    set((state) => ({
      settings: {
        ...state.settings,
        shortcuts: { ...state.settings.shortcuts, ...shortcuts },
      },
    })),

  resetSettings: () => set({ settings: defaultSettings }),
  setIsOpen: (isOpen) => set({ isOpen }),
}));
