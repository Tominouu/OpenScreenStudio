export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export function pointInRect(point: Point, rect: Rect): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

export function rectCenter(rect: Rect): Point {
  return {
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
  };
}

export function distance(a: Point, b: Point): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

export function scaleRect(rect: Rect, scale: number): Rect {
  const center = rectCenter(rect);
  const w = rect.width * scale;
  const h = rect.height * scale;
  return {
    x: center.x - w / 2,
    y: center.y - h / 2,
    width: w,
    height: h,
  };
}

export function clampRect(rect: Rect, bounds: Rect): Rect {
  return {
    x: Math.max(bounds.x, Math.min(rect.x, bounds.x + bounds.width - rect.width)),
    y: Math.max(bounds.y, Math.min(rect.y, bounds.y + bounds.height - rect.height)),
    width: Math.min(rect.width, bounds.width),
    height: Math.min(rect.height, bounds.height),
  };
}

export function aspectRatio(width: number, height: number): number {
  return width / height;
}
