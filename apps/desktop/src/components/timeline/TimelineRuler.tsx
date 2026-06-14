import { useMemo } from 'react';

interface TimelineRulerProps {
  duration: number;
  pixelsPerSecond: number;
}

export function TimelineRuler({ duration, pixelsPerSecond }: TimelineRulerProps) {
  const ticks = useMemo(() => {
    const result: { time: number; label: string; major: boolean }[] = [];
    const step = getStepSize(pixelsPerSecond);

    for (let t = 0; t <= duration; t += step) {
      const minutes = Math.floor(t / 60);
      const seconds = Math.floor(t % 60);
      const isMajor = minutes > 0 && seconds === 0;

      result.push({
        time: t,
        label: isMajor
          ? `${minutes}:${seconds.toString().padStart(2, '0')}`
          : `${Math.floor(t)}s`,
        major: isMajor || t === 0,
      });
    }

    return result;
  }, [duration, pixelsPerSecond]);

  return (
    <div
      className="absolute top-0 left-0 right-0 h-8 border-b border-surface-800 bg-surface-900/50"
      style={{ pointerEvents: 'none' }}
    >
      {ticks.map((tick) => (
        <div
          key={tick.time}
          className="absolute top-0 flex flex-col items-start"
          style={{ left: tick.time * pixelsPerSecond + 'px' }}
        >
          <div
            className={`border-l ${
              tick.major ? 'border-surface-600 h-3' : 'border-surface-700 h-2'
            }`}
          />
          <span className="text-[10px] font-mono text-surface-500 mt-0.5 ml-1 whitespace-nowrap">
            {tick.label}
          </span>
        </div>
      ))}
    </div>
  );
}

function getStepSize(pixelsPerSecond: number): number {
  if (pixelsPerSecond >= 100) return 1;
  if (pixelsPerSecond >= 40) return 2;
  if (pixelsPerSecond >= 20) return 5;
  if (pixelsPerSecond >= 10) return 10;
  return 30;
}
