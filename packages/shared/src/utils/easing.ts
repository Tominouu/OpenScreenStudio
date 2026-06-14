export function linear(t: number): number {
  return t;
}

export function easeInQuad(t: number): number {
  return t * t;
}

export function easeOutQuad(t: number): number {
  return t * (2 - t);
}

export function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

export function easeInCubic(t: number): number {
  return t * t * t;
}

export function easeOutCubic(t: number): number {
  const t1 = t - 1;
  return t1 * t1 * t1 + 1;
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 0.5 * Math.pow(2 * t - 2, 3) + 1;
}

export function easeInOutSine(t: number): number {
  return 0.5 * (1 - Math.cos(Math.PI * t));
}

export function spring(t: number, stiffness = 100, damping = 10): number {
  const s = stiffness * 5;
  const d = damping * 3;
  return 1 - Math.exp(-d * t) * Math.cos(s * t);
}

export function interpolate(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

export type EasingFunction = (t: number) => number;

export function getEasingFunction(name: string): EasingFunction {
  const map: Record<string, EasingFunction> = {
    linear,
    ease_in_quad: easeInQuad,
    ease_out_quad: easeOutQuad,
    ease_in_out_quad: easeInOutQuad,
    ease_in_cubic: easeInCubic,
    ease_out_cubic: easeOutCubic,
    ease_in_out_cubic: easeInOutCubic,
    ease_in_out_sine: easeInOutSine,
  };
  return map[name] || linear;
}
