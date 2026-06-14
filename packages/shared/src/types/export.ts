export interface ExportPreset {
  id: string;
  name: string;
  platform: Platform;
  width: number;
  height: number;
  fps: number;
  codec: string;
  format: string;
  bitrate: number;
  crop?: CropRect;
}

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type Platform = 'youtube' | 'tiktok' | 'shorts' | 'instagram_reel' | 'linkedin' | 'custom';
export type ExportResolution = '1080p' | '1440p' | '4k';
export type VideoCodec = 'h264' | 'h265' | 'av1';
export type OutputFormat = 'mp4' | 'mov' | 'gif';
