import { useCallback, useRef } from 'react';
import { cn, clamp } from '@/lib/utils';

interface SliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  className?: string;
  label?: string;
  showValue?: boolean;
  formatValue?: (value: number) => string;
}

export function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  className,
  label,
  showValue = true,
  formatValue,
}: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const percentage = ((value - min) / (max - min)) * 100;

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      const track = trackRef.current;
      if (!track) return;

      const updateValue = (clientX: number) => {
        const rect = track.getBoundingClientRect();
        const x = clamp((clientX - rect.left) / rect.width, 0, 1);
        const newValue = min + x * (max - min);
        const stepped = Math.round(newValue / step) * step;
        onChange(clamp(stepped, min, max));
      };

      updateValue(e.clientX);

      const onPointerMove = (e: PointerEvent) => updateValue(e.clientX);
      const onPointerUp = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    },
    [min, max, step, onChange],
  );

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && <span className="label">{label}</span>}
          {showValue && (
            <span className="text-xs font-mono text-surface-400">
              {formatValue ? formatValue(value) : value}
            </span>
          )}
        </div>
      )}
      <div
        ref={trackRef}
        className="relative h-2 bg-surface-800 rounded-full cursor-pointer group"
        onPointerDown={handlePointerDown}
      >
        <div
          className="absolute inset-y-0 left-0 bg-accent-500 rounded-full transition-[width] duration-75"
          style={{ width: `${percentage}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-accent-500 rounded-full shadow-md
                     opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ left: `calc(${percentage}% - 8px)` }}
        />
      </div>
    </div>
  );
}
