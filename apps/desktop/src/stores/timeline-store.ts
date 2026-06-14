import { create } from 'zustand';
import type { Track, TimelineEvent, Keyframe, TimelineAnalysis } from '@/types/timeline';

interface TimelineState {
  tracks: Track[];
  keyframes: Keyframe[];
  analysis: TimelineAnalysis | null;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  zoom: number;

  setTracks: (tracks: Track[]) => void;
  setKeyframes: (keyframes: Keyframe[]) => void;
  setAnalysis: (analysis: TimelineAnalysis | null) => void;
  addEvent: (trackId: string, event: TimelineEvent) => void;
  removeEvent: (trackId: string, eventId: string) => void;
  updateEvent: (trackId: string, eventId: string, event: Partial<TimelineEvent>) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setZoom: (zoom: number) => void;
  reset: () => void;
}

export const useTimelineStore = create<TimelineState>((set) => ({
  tracks: [],
  keyframes: [],
  analysis: null,
  currentTime: 0,
  duration: 0,
  isPlaying: false,
  zoom: 1,

  setTracks: (tracks) => set({ tracks }),
  setKeyframes: (keyframes) => set({ keyframes }),
  setAnalysis: (analysis) => set({ analysis }),

  addEvent: (trackId, event) =>
    set((state) => ({
      tracks: state.tracks.map((t) =>
        t.id === trackId ? { ...t, events: [...t.events, event] } : t,
      ),
    })),

  removeEvent: (trackId, eventId) =>
    set((state) => ({
      tracks: state.tracks.map((t) =>
        t.id === trackId
          ? { ...t, events: t.events.filter((e) => e.id !== eventId) }
          : t,
      ),
    })),

  updateEvent: (trackId, eventId, partial) =>
    set((state) => ({
      tracks: state.tracks.map((t) =>
        t.id === trackId
          ? {
              ...t,
              events: t.events.map((e) =>
                e.id === eventId ? { ...e, ...partial } : e,
              ),
            }
          : t,
      ),
    })),

  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setZoom: (zoom) => set({ zoom }),

  reset: () =>
    set({
      tracks: [],
      keyframes: [],
      analysis: null,
      currentTime: 0,
      duration: 0,
      isPlaying: false,
      zoom: 1,
    }),
}));
