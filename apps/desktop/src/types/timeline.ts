export type TrackType = 'video' | 'audio' | 'cursor' | 'effects' | 'captions';

export interface TimelineEvent {
  id: string;
  timestamp: number;
  duration: number;
  type: EventType;
  data: Record<string, unknown>;
}

export type EventType =
  | 'mouse_move'
  | 'click'
  | 'right_click'
  | 'double_click'
  | 'scroll'
  | 'key_down'
  | 'key_up'
  | 'region_change'
  | 'pause'
  | 'zoom'
  | 'camera_move'
  | 'effect';

export interface Track {
  id: string;
  name: string;
  type: TrackType;
  events: TimelineEvent[];
  visible: boolean;
  locked: boolean;
  order: number;
}

export interface Keyframe {
  id: string;
  timestamp: number;
  properties: KeyframeProperties;
  easing: EasingType;
}

export interface KeyframeProperties {
  x: number;
  y: number;
  scale: number;
  opacity: number;
}

export type EasingType =
  | 'linear'
  | 'ease_in_out'
  | 'ease_out'
  | 'ease_in'
  | { spring: { stiffness: number; damping: number } }
  | { bezier: { x1: number; y1: number; x2: number; y2: number } };

export interface TimelineAnalysis {
  events: TimelineEvent[];
  keyframes: Keyframe[];
  zones: ZoneOfInterest[];
  clicks: ClickEvent[];
  pauses: PauseSegment[];
}

export interface ZoneOfInterest {
  x: number;
  y: number;
  width: number;
  height: number;
  startTime: number;
  endTime: number;
  importance: number;
}

export interface ClickEvent {
  timestamp: number;
  x: number;
  y: number;
  button: number;
}

export interface PauseSegment {
  startTime: number;
  endTime: number;
  duration: number;
}
