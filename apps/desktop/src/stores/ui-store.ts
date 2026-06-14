import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  effectsPanelOpen: boolean;
  exportDialogOpen: boolean;
  isFullscreen: boolean;

  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setEffectsPanelOpen: (open: boolean) => void;
  setExportDialogOpen: (open: boolean) => void;
  setIsFullscreen: (fullscreen: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  effectsPanelOpen: false,
  exportDialogOpen: false,
  isFullscreen: false,

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setEffectsPanelOpen: (effectsPanelOpen) => set({ effectsPanelOpen }),
  setExportDialogOpen: (exportDialogOpen) => set({ exportDialogOpen }),
  setIsFullscreen: (isFullscreen) => set({ isFullscreen }),
}));
