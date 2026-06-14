import { useSettingsStore } from '@/stores/settings-store';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Button } from '@/components/ui/Button';

export function Settings() {
  const {
    settings,
    updateGeneral,
    updateRecording,
    updateExport,
    updateShortcuts,
    resetSettings,
  } = useSettingsStore();

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-surface-100">Settings</h1>
        <p className="text-surface-500 mt-1">Configure your preferences</p>
      </div>

      <div className="space-y-8">
        {/* General */}
        <section className="card">
          <h2 className="text-lg font-semibold text-surface-200 mb-4">General</h2>
          <div className="space-y-4">
            <Select
              label="Theme"
              value={settings.general.theme}
              options={[
                { value: 'dark', label: 'Dark' },
                { value: 'light', label: 'Light' },
                { value: 'system', label: 'System' },
              ]}
              onChange={(value) => updateGeneral({ theme: value as 'dark' | 'light' | 'system' })}
            />
            <Select
              label="Language"
              value={settings.general.language}
              options={[
                { value: 'en', label: 'English' },
                { value: 'fr', label: 'Français' },
              ]}
              onChange={(value) => updateGeneral({ language: value })}
            />
            <div className="flex flex-col gap-1.5">
              <label className="label">Output Directory</label>
              <input
                className="input"
                value={settings.general.outputDirectory}
                onChange={(e) => updateGeneral({ outputDirectory: e.target.value })}
              />
            </div>
            <Switch
              label="Auto-save projects"
              description="Automatically save your projects on changes"
              checked={settings.general.autoSave}
              onChange={(checked) => updateGeneral({ autoSave: checked })}
            />
          </div>
        </section>

        {/* Recording */}
        <section className="card">
          <h2 className="text-lg font-semibold text-surface-200 mb-4">Recording</h2>
          <div className="space-y-4">
            <Select
              label="Default FPS"
              value={String(settings.recording.defaultFps)}
              options={[
                { value: '30', label: '30 FPS' },
                { value: '60', label: '60 FPS' },
                { value: '120', label: '120 FPS' },
              ]}
              onChange={(value) => updateRecording({ defaultFps: parseInt(value) })}
            />
            <Switch
              label="Capture Audio"
              description="Record microphone audio alongside screen"
              checked={settings.recording.captureAudio}
              onChange={(checked) => updateRecording({ captureAudio: checked })}
            />
            <Switch
              label="Capture Keyboard"
              description="Record keyboard input for on-screen display"
              checked={settings.recording.captureKeyboard}
              onChange={(checked) => updateRecording({ captureKeyboard: checked })}
            />
            <Switch
              label="Cursor Effects"
              description="Show cursor highlights and click animations"
              checked={settings.recording.showCursorEffects}
              onChange={(checked) => updateRecording({ showCursorEffects: checked })}
            />
            <Switch
              label="Keyboard Overlay"
              description="Show pressed keys on screen during recording"
              checked={settings.recording.showKeyboardOverlay}
              onChange={(checked) => updateRecording({ showKeyboardOverlay: checked })}
            />
          </div>
        </section>

        {/* Export */}
        <section className="card">
          <h2 className="text-lg font-semibold text-surface-200 mb-4">Export</h2>
          <div className="space-y-4">
            <Select
              label="Default Format"
              value={settings.export.defaultFormat}
              options={[
                { value: 'mp4', label: 'MP4' },
                { value: 'mov', label: 'MOV' },
                { value: 'gif', label: 'GIF' },
              ]}
              onChange={(value) =>
                updateExport({ defaultFormat: value as 'mp4' | 'mov' | 'gif' })
              }
            />
            <Select
              label="Default Codec"
              value={settings.export.defaultCodec}
              options={[
                { value: 'h264', label: 'H.264' },
                { value: 'h265', label: 'H.265 / HEVC' },
                { value: 'av1', label: 'AV1' },
              ]}
              onChange={(value) =>
                updateExport({ defaultCodec: value as 'h264' | 'h265' | 'av1' })
              }
            />
            <Select
              label="Default Resolution"
              value={settings.export.defaultResolution}
              options={[
                { value: '1080p', label: '1080p' },
                { value: '1440p', label: '1440p' },
                { value: '4k', label: '4K' },
              ]}
              onChange={(value) =>
                updateExport({ defaultResolution: value as '1080p' | '1440p' | '4k' })
              }
            />
            <Switch
              label="GPU Acceleration"
              description="Use hardware encoder for faster exports"
              checked={settings.export.gpuAcceleration}
              onChange={(checked) => updateExport({ gpuAcceleration: checked })}
            />
          </div>
        </section>

        {/* Keyboard Shortcuts */}
        <section className="card">
          <h2 className="text-lg font-semibold text-surface-200 mb-4">
            Keyboard Shortcuts
          </h2>
          <div className="space-y-4">
            <ShortcutInput
              label="Start/Stop Recording"
              value={settings.shortcuts.startStopRecording}
              onChange={(value) => updateShortcuts({ startStopRecording: value })}
            />
            <ShortcutInput
              label="Pause/Resume Recording"
              value={settings.shortcuts.pauseResumeRecording}
              onChange={(value) => updateShortcuts({ pauseResumeRecording: value })}
            />
            <ShortcutInput
              label="Toggle Overlay"
              value={settings.shortcuts.toggleOverlay}
              onChange={(value) => updateShortcuts({ toggleOverlay: value })}
            />
          </div>
        </section>

        <div className="flex items-center justify-between pb-8">
          <Button variant="ghost" onClick={resetSettings}>
            Reset to Defaults
          </Button>
        </div>
      </div>
    </div>
  );
}

function ShortcutInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <label className="text-sm font-medium text-surface-300">{label}</label>
      <div className="flex items-center gap-2">
        <kbd className="kbd text-xs font-mono">{value}</kbd>
        <button
          className="btn-ghost p-1 rounded-lg"
          onClick={() => {
            const newValue = prompt('Press new shortcut combination', value);
            if (newValue) onChange(newValue);
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
