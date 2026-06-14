import { useRef, useCallback } from 'react';
import { useTimelineStore } from '@/stores/timeline-store';
import { Track } from './Track';
import { Playhead } from './Playhead';
import { TimelineRuler } from './TimelineRuler';
import { Button } from '@/components/ui/Button';
import { formatDuration } from '@/lib/utils';

export function Timeline() {
  const {
    tracks,
    duration,
    currentTime,
    zoom,
    setCurrentTime,
    setDuration,
    setZoom,
    setIsPlaying,
    isPlaying,
  } = useTimelineStore();

  const containerRef = useRef<HTMLDivElement>(null);
  const pixelsPerSecond = 50 * zoom;

  const handleTimelineClick = useCallback(
    (e: React.MouseEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = e.clientX - rect.left;
      const time = x / pixelsPerSecond;
      setCurrentTime(Math.max(0, Math.min(time, duration)));
    },
    [pixelsPerSecond, duration, setCurrentTime],
  );

  const totalWidth = Math.max(pixelsPerSecond * duration, containerRef.current?.clientWidth || 800);

  return (
    <div className="flex flex-col">
      {/* Timeline header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            )}
          </Button>
          <span className="text-xs font-mono text-surface-400 tabular-nums">
            {formatDuration(currentTime)} / {formatDuration(duration)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setZoom(Math.max(0.25, zoom - 0.25))}
            disabled={zoom <= 0.25}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /><path d="M8 11h6" />
            </svg>
          </Button>
          <span className="text-xs text-surface-500 w-8 text-center">{Math.round(zoom * 100)}%</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setZoom(Math.min(4, zoom + 0.25))}
            disabled={zoom >= 4}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /><path d="M11 8v6" /><path d="M8 11h6" />
            </svg>
          </Button>
        </div>
      </div>

      {/* Timeline area */}
      <div
        ref={containerRef}
        className="relative overflow-x-auto overflow-y-hidden rounded-xl bg-surface-900 border border-surface-800"
        style={{ height: tracks.length * 48 + 32 + 'px' }}
      >
        <div
          className="relative"
          style={{ width: totalWidth + 'px', height: '100%' }}
        >
          {/* Ruler */}
          <TimelineRuler
            duration={duration}
            pixelsPerSecond={pixelsPerSecond}
          />

          {/* Tracks */}
          <div
            className="absolute top-8 left-0 right-0 bottom-0"
            onClick={handleTimelineClick}
          >
            {tracks.map((track, i) => (
              <Track
                key={track.id}
                track={track}
                index={i}
                pixelsPerSecond={pixelsPerSecond}
              />
            ))}
          </div>

          {/* Playhead */}
          <Playhead
            currentTime={currentTime}
            pixelsPerSecond={pixelsPerSecond}
          />
        </div>
      </div>
    </div>
  );
}
