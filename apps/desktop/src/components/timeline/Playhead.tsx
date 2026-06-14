interface PlayheadProps {
  currentTime: number;
  pixelsPerSecond: number;
}

export function Playhead({ currentTime, pixelsPerSecond }: PlayheadProps) {
  const x = currentTime * pixelsPerSecond;

  return (
    <div
      className="absolute top-0 bottom-0 w-[2px] bg-accent-500 z-20 pointer-events-none"
      style={{ left: x + 'px' }}
    >
      <div className="w-3 h-3 -ml-[5px] -mt-[1px] bg-accent-500 rounded-full" />
    </div>
  );
}
