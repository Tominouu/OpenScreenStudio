export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  author?: string;
  hooks: PluginHook[];
}

export type PluginHook =
  | 'on_capture_frame'
  | 'on_timeline_analyze'
  | 'on_render_frame'
  | 'on_export_start'
  | 'on_export_complete';

export interface PluginInfo {
  id: string;
  name: string;
  version: string;
  enabled: boolean;
  has_ui: boolean;
}

export interface PluginAPI {
  getSetting: (key: string) => Promise<string>;
  setSetting: (key: string, value: string) => Promise<void>;
  log: (level: 'info' | 'warn' | 'error', message: string) => void;
  emitEvent: (event: string, payload: unknown) => void;
}
