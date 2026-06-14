import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecordingStore } from '@/stores/recording-store';
import { Button } from '@/components/ui/Button';
import { Kbd } from '@/components/ui/Kbd';
import { cn } from '@/lib/utils';
import * as commands from '@/lib/commands';
import type { CaptureSource, RecordingOptions } from '@/types/recording';

export function Recorder() {
  const navigate = useNavigate();
  const { sources, selectedSource, isRecording, isPaused, setSources, selectSource } =
    useRecordingStore();
  const [countdown, setCountdown] = useState(0);
  const [recordingTime, setRecordingTime] = useState(0);

  useEffect(() => {
    commands.getAvailableSources().then(setSources).catch(console.error);
  }, [setSources]);

  useEffect(() => {
    if (!isRecording) {
      setRecordingTime(0);
      return;
    }
    const interval = setInterval(() => {
      setRecordingTime((t) => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleStartRecording = async () => {
    if (!selectedSource) return;
    setCountdown(3);
    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(interval);
          doStart();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  };

  const doStart = async () => {
    if (!selectedSource) return;
    try {
      const options: RecordingOptions = {
        sourceId: selectedSource.id,
        sourceKind: selectedSource.kind,
        fps: 60,
        captureAudio: true,
        captureKeyboard: false,
      };
      await commands.startRecording(options);
      useRecordingStore.getState().startRecording({
        id: 'temp',
        isPaused: false,
        startTime: Date.now(),
        duration: 0,
        source: selectedSource,
      });
    } catch (err) {
      console.error('Recording failed to start:', err);
    }
  };

  const handleStopRecording = async () => {
    try {
      await commands.stopRecording();
      useRecordingStore.getState().stopRecording();
      navigate('/');
    } catch (err) {
      console.error('Failed to stop recording:', err);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (isRecording) {
    return (
      <div className="h-full flex flex-col items-center justify-center animate-fade-in">
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="w-3 h-3 rounded-full bg-recording animate-pulse-recording" />
            <span className="text-6xl font-mono font-bold tabular-nums text-surface-100">
              {formatTime(recordingTime)}
            </span>
          </div>

          <div className="flex items-center justify-center gap-4">
            <Button
              variant="danger"
              size="lg"
              onClick={handleStopRecording}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="mr-2"
              >
                <rect width="24" height="24" rx="4" />
              </svg>
              Stop Recording
            </Button>
            <Kbd>⌘⇧R</Kbd>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-surface-100">Screen Recorder</h1>
        <p className="text-surface-500 mt-1">
          Choose a source and start recording
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {sources.map((source) => (
          <SourceCard
            key={source.id}
            source={source}
            selected={selectedSource?.id === source.id}
            onSelect={() => selectSource(source)}
          />
        ))}
      </div>

      {selectedSource && (
        <div className="glass-panel rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-surface-200">
                {selectedSource.name}
              </h3>
              <p className="text-sm text-surface-500">
                {selectedSource.width}x{selectedSource.height} ·{' '}
                {selectedSource.kind === 'screen'
                  ? 'Full Screen'
                  : selectedSource.kind === 'window'
                    ? 'Window'
                    : 'Region'}
              </p>
            </div>
            <Button onClick={handleStartRecording} disabled={countdown > 0}>
              {countdown > 0 ? (
                <span className="font-mono">{countdown}</span>
              ) : (
                'Start Recording'
              )}
            </Button>
          </div>
        </div>
      )}

      <div className="mt-8">
        <h3 className="text-sm font-medium text-surface-400 mb-4">
          Quick Recording
        </h3>
        <div className="flex items-center gap-4 text-sm text-surface-500">
          <span>Press</span>
          <Kbd>⌘⇧R</Kbd>
          <span>to start/stop recording from anywhere</span>
        </div>
      </div>
    </div>
  );
}

function SourceCard({
  source,
  selected,
  onSelect,
}: {
  source: CaptureSource;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        'card card-hover text-left transition-all duration-150',
        selected && 'ring-2 ring-accent-500 bg-accent-500/5',
      )}
    >
      <div
        className={cn(
          'w-full h-32 rounded-xl mb-3 flex items-center justify-center transition-colors',
          selected ? 'bg-accent-500/10' : 'bg-surface-800',
        )}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className={selected ? 'text-accent-400' : 'text-surface-600'}
        >
          {source.kind === 'screen' ? (
            <>
              <rect width="20" height="14" x="2" y="3" rx="2" />
              <path d="M8 21h8" />
              <path d="M12 17v4" />
            </>
          ) : source.kind === 'window' ? (
            <>
              <rect width="18" height="16" x="3" y="4" rx="2" />
              <path d="M3 8h18" />
              <circle cx="6.5" cy="6.5" r=".5" fill="currentColor" />
              <circle cx="9.5" cy="6.5" r=".5" fill="currentColor" />
              <circle cx="12.5" cy="6.5" r=".5" fill="currentColor" />
            </>
          ) : (
            <>
              <rect width="16" height="16" x="4" y="4" rx="2" strokeDasharray="2 2" />
              <rect width="10" height="10" x="7" y="7" rx="1" className="fill-accent-500/20 stroke-accent-500" />
            </>
          )}
        </svg>
      </div>
      <h3 className="font-medium text-surface-200 truncate">{source.name}</h3>
      <p className="text-xs text-surface-500 mt-1">
        {source.width}x{source.height}
      </p>
    </button>
  );
}
