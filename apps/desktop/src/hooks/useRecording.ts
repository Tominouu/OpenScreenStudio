import { useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { useRecordingStore } from '@/stores/recording-store';
import { useProjectStore } from '@/stores/project-store';
import type { RecordingOptions, CaptureSource } from '@/types/recording';

export function useRecording() {
  const {
    isRecording,
    isPaused,
    session,
    sources,
    selectedSource,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    setSources,
    selectSource,
  } = useRecordingStore();

  const loadSources = useCallback(async () => {
    try {
      const result = await invoke<CaptureSource[]>('get_available_sources');
      setSources(result);
    } catch (err) {
      console.error('Failed to load sources:', err);
    }
  }, [setSources]);

  const start = useCallback(
    async (options: RecordingOptions) => {
      try {
        const id = await invoke<string>('start_recording', { options });
        startRecording({
          id,
          isPaused: false,
          startTime: Date.now(),
          duration: 0,
          source: selectedSource!,
        });
        return id;
      } catch (err) {
        console.error('Failed to start recording:', err);
        throw err;
      }
    },
    [selectedSource, startRecording],
  );

  const stop = useCallback(async () => {
    try {
      const id = await invoke<string>('stop_recording');
      stopRecording();
      return id;
    } catch (err) {
      console.error('Failed to stop recording:', err);
      throw err;
    }
  }, [stopRecording]);

  const pause = useCallback(async () => {
    try {
      await invoke<void>('pause_recording');
      pauseRecording();
    } catch (err) {
      console.error('Failed to pause recording:', err);
    }
  }, [pauseRecording]);

  const resume = useCallback(async () => {
    try {
      await invoke<void>('resume_recording');
      resumeRecording();
    } catch (err) {
      console.error('Failed to resume recording:', err);
    }
  }, [resumeRecording]);

  return {
    isRecording,
    isPaused,
    session,
    sources,
    selectedSource,
    selectSource,
    loadSources,
    start,
    stop,
    pause,
    resume,
  };
}
