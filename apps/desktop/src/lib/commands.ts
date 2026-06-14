import { invoke } from '@tauri-apps/api/core';
import type {
  CaptureSource,
  RecordingOptions,
  CursorEvent,
} from '@/types/recording';
import type { Track, TimelineAnalysis, Keyframe } from '@/types/timeline';
import type { ExportPreset, ExportOptions } from '@/types/export';
import type { Project, CreateProjectRequest } from '@/types/project';

// ─── Recording ───────────────────────────────────────────

export async function getAvailableSources(): Promise<CaptureSource[]> {
  return invoke<CaptureSource[]>('get_available_sources');
}

export async function startRecording(
  options: RecordingOptions,
): Promise<string> {
  return invoke<string>('start_recording', { options });
}

export async function stopRecording(): Promise<string> {
  return invoke<string>('stop_recording');
}

export async function pauseRecording(): Promise<void> {
  return invoke<void>('pause_recording');
}

export async function resumeRecording(): Promise<void> {
  return invoke<void>('resume_recording');
}

// ─── Timeline ────────────────────────────────────────────

export async function analyzeTimeline(
  recordingId: string,
  cursorData: CursorEvent[],
  duration: number,
  width: number,
  height: number,
): Promise<TimelineAnalysis> {
  return invoke<TimelineAnalysis>('analyze_timeline', {
    recordingId,
    cursorData,
    duration,
    width,
    height,
  });
}

export async function getTimeline(
  recordingId: string,
): Promise<Track[]> {
  return invoke<Track[]>('get_timeline', { recordingId });
}

export async function updateTimeline(
  tracks: Track[],
): Promise<void> {
  return invoke<void>('update_timeline', { tracks });
}

export async function generateKeyframes(
  analysis: TimelineAnalysis,
  zoomConfig?: unknown,
  cameraConfig?: unknown,
  cursorConfig?: unknown,
): Promise<Keyframe[]> {
  return invoke<Keyframe[]>('generate_keyframes', {
    analysis,
    zoomConfig,
    cameraConfig,
    cursorConfig,
  });
}

// ─── Export ──────────────────────────────────────────────

export async function exportVideo(
  options: ExportOptions,
): Promise<string> {
  return invoke<string>('export_video', { options });
}

export async function getExportPresets(): Promise<ExportPreset[]> {
  return invoke<ExportPreset[]>('get_export_presets');
}

// ─── Projects ────────────────────────────────────────────

export async function createProject(
  request: CreateProjectRequest,
): Promise<Project> {
  return invoke<Project>('create_project', { request });
}

export async function getProjects(): Promise<Project[]> {
  return invoke<Project[]>('get_projects');
}

export async function getProject(id: string): Promise<Project> {
  return invoke<Project>('get_project', { id });
}

export async function deleteProject(id: string): Promise<void> {
  return invoke<void>('delete_project', { id });
}

// ─── Settings ────────────────────────────────────────────

export async function getSetting(key: string): Promise<string> {
  return invoke<string>('get_setting', { key });
}

export async function setSetting(
  key: string,
  value: string,
): Promise<void> {
  return invoke<void>('set_setting', { key, value });
}

export async function getAllSettings(): Promise<Record<string, string>> {
  return invoke<Record<string, string>>('get_all_settings');
}
