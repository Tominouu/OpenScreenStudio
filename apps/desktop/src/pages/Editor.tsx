import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProjectStore } from '@/stores/project-store';
import { useTimelineStore } from '@/stores/timeline-store';
import { useUIStore } from '@/stores/ui-store';
import { Button } from '@/components/ui/Button';
import { Timeline } from '@/components/timeline/Timeline';
import { EffectsPanel } from '@/components/effects/EffectsPanel';
import { ExportDialog } from '@/components/export/ExportDialog';
import { formatDuration } from '@/lib/utils';
import * as commands from '@/lib/commands';

export function Editor() {
  const { id } = useParams<{ id: string }>();
  const { currentProject, setCurrentProject } = useProjectStore();
  const { currentTime, duration, isPlaying, setIsPlaying, setCurrentTime } = useTimelineStore();
  const { effectsPanelOpen, exportDialogOpen, setExportDialogOpen, setEffectsPanelOpen } = useUIStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    commands
      .getProject(id)
      .then((project) => {
        setCurrentProject(project);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, setCurrentProject]);

  if (loading || !currentProject) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-surface-700 border-t-accent-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-surface-100">{currentProject.name}</h1>
          <p className="text-sm text-surface-500">
            {currentProject.width}x{currentProject.height} · {currentProject.fps} FPS
            {duration > 0 && ` · ${formatDuration(duration)}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setEffectsPanelOpen(!effectsPanelOpen)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={effectsPanelOpen ? 'text-accent-400' : ''}
            >
              <path d="M12 3L20 9V21H4V9L12 3Z" />
              <line x1="9" y1="13" x2="15" y2="13" />
            </svg>
          </Button>
          <Button size="sm" onClick={() => setExportDialogOpen(true)}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="mr-1.5"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Export
          </Button>
        </div>
      </div>

      <div className="flex flex-1 gap-4 min-h-0">
        {/* Video preview */}
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex-1 glass-panel rounded-2xl flex items-center justify-center min-h-0">
            <div className="text-center">
              <svg
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                className="text-surface-700 mx-auto mb-4"
              >
                <polygon points="23 7 16 12 23 17 23 7" />
                <rect width="15" height="14" x="1" y="5" rx="2" ry="2" />
              </svg>
              <p className="text-surface-500 text-sm">Preview</p>
              <p className="text-surface-600 text-xs mt-1">
                {formatDuration(currentTime)} / {formatDuration(duration || 0)}
              </p>
            </div>
          </div>

          {/* Timeline */}
          <div className="glass-panel rounded-2xl p-4">
            <Timeline />
          </div>

          {/* Playback controls */}
          <div className="flex items-center justify-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentTime(Math.max(0, currentTime - 5))}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z" />
              </svg>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentTime(Math.min(duration, currentTime + 5))}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13 18V6l8.5 6-8.5 6zm-8.5-6l8.5-6v12l-8.5-6z" />
              </svg>
            </Button>
          </div>
        </div>

        {/* Effects panel */}
        {effectsPanelOpen && (
          <div className="w-80 flex-shrink-0">
            <EffectsPanel />
          </div>
        )}
      </div>

      {/* Export dialog */}
      {exportDialogOpen && (
        <ExportDialog
          onClose={() => setExportDialogOpen(false)}
        />
      )}
    </div>
  );
}
