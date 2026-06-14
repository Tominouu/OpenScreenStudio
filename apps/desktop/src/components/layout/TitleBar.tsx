import { useRecordingStore } from '@/stores/recording-store';
import { formatDuration } from '@/lib/utils';

export function TitleBar() {
  const { isRecording, isPaused, session } = useRecordingStore();

  return (
    <header className="h-10 flex items-center justify-between px-4 bg-surface-950 border-b border-surface-800/50">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-surface-300 tracking-tight">
          OpenScreenStudio
        </span>
      </div>

      {isRecording && (
        <div className="flex items-center gap-2 bg-surface-900 rounded-lg px-3 py-1">
          <span
            className={cn(
              'w-2 h-2 rounded-full',
              isPaused ? 'bg-amber-400' : 'bg-recording animate-pulse-recording',
            )}
          />
          <span className="text-xs font-mono text-surface-300">
            {session ? formatDuration((Date.now() - session.startTime) / 1000) : '00:00'}
          </span>
          {isPaused && (
            <span className="text-xs text-amber-400 font-medium">PAUSED</span>
          )}
        </div>
      )}

      <div className="w-20" />
    </header>
  );
}

import { cn } from '@/lib/utils';
