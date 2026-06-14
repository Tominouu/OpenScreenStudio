import { useEffect } from 'react';
import { useSettingsStore } from '@/stores/settings-store';
import { useRecordingStore } from '@/stores/recording-store';

export function useHotkeys() {
  const { settings } = useSettingsStore();
  const { isRecording } = useRecordingStore();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const isMeta = e.metaKey || e.ctrlKey;
      const shift = e.shiftKey;

      const shortcuts = settings.shortcuts;

      // Start/Stop recording
      if (isMeta && shift && e.key === 'R') {
        e.preventDefault();
        if (!isRecording) {
          // TODO: trigger start recording
        } else {
          // TODO: trigger stop recording
        }
      }

      // Toggle sidebar
      if (isMeta && e.key === 'b') {
        e.preventDefault();
        // TODO: toggle sidebar
      }

      // Save
      if (isMeta && e.key === 's') {
        e.preventDefault();
        // TODO: save project
      }

      // Undo
      if (isMeta && e.key === 'z') {
        e.preventDefault();
        // TODO: undo
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settings.shortcuts, isRecording]);
}
