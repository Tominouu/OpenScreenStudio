export interface ZoomConfig {
  enabled: boolean;
  zoomFactor: number;
  durationSecs: number;
  holdSecs: number;
  returnSecs: number;
  minRegionSize: number;
}

export interface CursorEffectConfig {
  enabled: boolean;
  haloRadius: number;
  haloColor: string;
  clickAnimation: ClickAnimationType;
  highlightCircle: boolean;
  highlightCircleRadius: number;
  waveOnClick: boolean;
}

export type ClickAnimationType = 'none' | 'ripple' | 'pulse' | 'flash';

export interface CameraConfig {
  enabled: boolean;
  interpolation: InterpolationMethod;
  springStiffness: number;
  springDamping: number;
  panSmoothness: number;
}

export type InterpolationMethod = 'bezier' | 'spring' | 'cubic';

export interface EffectConfig {
  zoom?: ZoomConfig;
  cursor?: CursorEffectConfig;
  camera?: CameraConfig;
}
