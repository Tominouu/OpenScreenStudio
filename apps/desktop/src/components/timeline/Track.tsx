import { cn } from '@/lib/utils';
import type { Track as TrackType } from '@/types/timeline';

interface TrackProps {
  track: TrackType;
  index: number;
  pixelsPerSecond: number;
}

const trackColors: Record<string, string> = {
  video: 'bg-blue-500/20 border-blue-500/40',
  audio: 'bg-emerald-500/20 border-emerald-500/40',
  cursor: 'bg-amber-500/20 border-amber-500/40',
  effects: 'bg-purple-500/20 border-purple-500/40',
  captions: 'bg-pink-500/20 border-pink-500/40',
};

const trackLabels: Record<string, string> = {
  video: 'V',
  audio: 'A',
  cursor: 'C',
  effects: 'FX',
  captions: 'CC',
};

export function Track({ track, index, pixelsPerSecond }: TrackProps) {
  return (
    <div
      className={cn(
        'flex items-center border-b border-surface-800 last:border-b-0',
        !track.visible && 'opacity-40',
      )}
      style={{ height: '48px' }}
    >
      {/* Track label */}
      <div className="flex items-center gap-2 px-3 w-16 flex-shrink-0">
        <span
          className={cn(
            'w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold',
            trackColors[track.type] || 'bg-surface-800',
          )}
        >
          {trackLabels[track.type] || '?'}
        </span>
      </div>

      {/* Track content */}
      <div className="flex-1 relative h-full">
        {/* Clip blocks */}
        {track.events.map((event) => (
          <div
            key={event.id}
            className={cn(
              'absolute top-1 bottom-1 rounded-md border',
              trackColors[track.type] || 'bg-surface-800 border-surface-700',
            )}
            style={{
              left: event.timestamp * pixelsPerSecond + 'px',
              width: Math.max(4, event.duration * pixelsPerSecond) + 'px',
            }}
          >
            <span className="text-[10px] px-1.5 leading-none mt-1 block truncate opacity-70">
              {event.type}
            </span>
          </div>
        ))}

        {/* Grid lines */}
        {Array.from({ length: Math.floor(1000 / pixelsPerSecond) + 1 }).map(
          (_, i) => (
            <div
              key={i}
              className="absolute top-0 bottom-0 border-l border-surface-800/50"
              style={{ left: i * 1000 + 'px' }}
            />
          ),
        )}
      </div>
    </div>
  );
}
