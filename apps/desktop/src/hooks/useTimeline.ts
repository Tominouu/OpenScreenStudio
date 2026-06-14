import { useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { useTimelineStore } from '@/stores/timeline-store';
import type { Track, TimelineAnalysis } from '@/types/timeline';

export function useTimeline() {
  const {
    tracks,
    keyframes,
    analysis,
    currentTime,
    duration,
    isPlaying,
    zoom,
    setTracks,
    setKeyframes,
    setAnalysis,
    setCurrentTime,
    setDuration,
    setIsPlaying,
    setZoom,
  } = useTimelineStore();

  const analyze = useCallback(
    async (
      recordingId: string,
      cursorData: unknown[],
      duration: number,
      width: number,
      height: number,
    ) => {
      try {
        const result = await invoke<TimelineAnalysis>('analyze_timeline', {
          recordingId,
          cursorData,
          duration,
          width,
          height,
        });
        setAnalysis(result);
        setKeyframes(result.keyframes);
        return result;
      } catch (err) {
        console.error('Failed to analyze timeline:', err);
        throw err;
      }
    },
    [setAnalysis, setKeyframes],
  );

  const loadTimeline = useCallback(
    async (recordingId: string) => {
      try {
        const result = await invoke<Track[]>('get_timeline', { recordingId });
        setTracks(result);
      } catch (err) {
        console.error('Failed to load timeline:', err);
      }
    },
    [setTracks],
  );

  const updateTimeline = useCallback(
    async (updatedTracks: Track[]) => {
      try {
        await invoke<void>('update_timeline', { tracks: updatedTracks });
        setTracks(updatedTracks);
      } catch (err) {
        console.error('Failed to update timeline:', err);
      }
    },
    [setTracks],
  );

  const play = useCallback(() => setIsPlaying(true), [setIsPlaying]);
  const pause = useCallback(() => setIsPlaying(false), [setIsPlaying]);

  const seek = useCallback(
    (time: number) => {
      setCurrentTime(Math.max(0, Math.min(time, duration)));
    },
    [duration, setCurrentTime],
  );

  return {
    tracks,
    keyframes,
    analysis,
    currentTime,
    duration,
    isPlaying,
    zoom,
    analyze,
    loadTimeline,
    updateTimeline,
    setCurrentTime,
    setDuration,
    play,
    pause,
    seek,
    setZoom,
  };
}
