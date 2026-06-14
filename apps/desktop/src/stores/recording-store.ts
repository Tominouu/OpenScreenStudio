import { create } from 'zustand';
import type { CaptureSource, RecordingSession, CursorEvent, KeyboardEvent } from '@/types/recording';

interface RecordingState {
  isRecording: boolean;
  isPaused: boolean;
  session: RecordingSession | null;
  sources: CaptureSource[];
  selectedSource: CaptureSource | null;
  cursorEvents: CursorEvent[];
  keyboardEvents: KeyboardEvent[];

  setSources: (sources: CaptureSource[]) => void;
  selectSource: (source: CaptureSource | null) => void;
  startRecording: (session: RecordingSession) => void;
  stopRecording: () => void;
  pauseRecording: () => void;
  resumeRecording: () => void;
  addCursorEvent: (event: CursorEvent) => void;
  addKeyboardEvent: (event: KeyboardEvent) => void;
  reset: () => void;
}

export const useRecordingStore = create<RecordingState>((set) => ({
  isRecording: false,
  isPaused: false,
  session: null,
  sources: [],
  selectedSource: null,
  cursorEvents: [],
  keyboardEvents: [],

  setSources: (sources) => set({ sources }),

  selectSource: (source) => set({ selectedSource: source }),

  startRecording: (session) =>
    set({
      isRecording: true,
      isPaused: false,
      session,
      cursorEvents: [],
      keyboardEvents: [],
    }),

  stopRecording: () =>
    set({
      isRecording: false,
      isPaused: false,
      session: null,
    }),

  pauseRecording: () =>
    set((state) => ({
      isPaused: true,
      session: state.session ? { ...state.session, isPaused: true } : null,
    })),

  resumeRecording: () =>
    set((state) => ({
      isPaused: false,
      session: state.session ? { ...state.session, isPaused: false } : null,
    })),

  addCursorEvent: (event) =>
    set((state) => ({
      cursorEvents: [...state.cursorEvents, event],
    })),

  addKeyboardEvent: (event) =>
    set((state) => ({
      keyboardEvents: [...state.keyboardEvents, event],
    })),

  reset: () =>
    set({
      isRecording: false,
      isPaused: false,
      session: null,
      cursorEvents: [],
      keyboardEvents: [],
    }),
}));
