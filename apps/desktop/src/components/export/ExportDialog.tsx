import { useState, useEffect } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import * as commands from '@/lib/commands';
import type { ExportPreset, ExportOptions, ExportResolution, VideoCodec, OutputFormat } from '@/types/export';

interface ExportDialogProps {
  onClose: () => void;
}

export function ExportDialog({ onClose }: ExportDialogProps) {
  const [presets, setPresets] = useState<ExportPreset[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<string>('youtube-16-9');
  const [codec, setCodec] = useState<VideoCodec>('h264');
  const [format, setFormat] = useState<OutputFormat>('mp4');
  const [resolution, setResolution] = useState<ExportResolution>('1080p');
  const [includeAudio, setIncludeAudio] = useState(true);
  const [includeCursor, setIncludeCursor] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    commands.getExportPresets().then(setPresets).catch(console.error);
  }, []);

  const handleExport = async () => {
    setExporting(true);

    const options: ExportOptions = {
      recordingId: 'current',
      format,
      codec,
      resolution,
      presetId: selectedPreset,
      outputPath: '',
      includeAudio,
      includeCursor,
    };

    try {
      await commands.exportVideo(options);
      // Simulate progress
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((r) => setTimeout(r, 200));
        setProgress(i);
      }
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setExporting(false);
      onClose();
    }
  };

  const currentPreset = presets.find((p) => p.id === selectedPreset);

  return (
    <Dialog open onClose={onClose} title="Export Video" className="max-w-md">
      <div className="space-y-5">
        <Select
          label="Preset"
          value={selectedPreset}
          options={presets.map((p) => ({
            value: p.id,
            label: `${p.name} (${p.width}x${p.height})`,
          }))}
          onChange={setSelectedPreset}
        />

        {currentPreset && (
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-surface-800 text-xs text-surface-400">
            <span>{currentPreset.width}x{currentPreset.height}</span>
            <span className="w-1 h-1 rounded-full bg-surface-700" />
            <span>{currentPreset.fps} FPS</span>
            <span className="w-1 h-1 rounded-full bg-surface-700" />
            <span>{currentPreset.codec.toUpperCase()}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Codec"
            value={codec}
            options={[
              { value: 'h264', label: 'H.264' },
              { value: 'h265', label: 'H.265' },
              { value: 'av1', label: 'AV1' },
            ]}
            onChange={(v) => setCodec(v as VideoCodec)}
          />
          <Select
            label="Format"
            value={format}
            options={[
              { value: 'mp4', label: 'MP4' },
              { value: 'mov', label: 'MOV' },
              { value: 'gif', label: 'GIF' },
            ]}
            onChange={(v) => setFormat(v as OutputFormat)}
          />
        </div>

        <Select
          label="Resolution"
          value={resolution}
          options={[
            { value: '1080p', label: '1080p (1920x1080)' },
            { value: '1440p', label: '1440p (2560x1440)' },
            { value: '4k', label: '4K (3840x2160)' },
          ]}
          onChange={(v) => setResolution(v as ExportResolution)}
        />

        <div className="space-y-3 pt-2">
          <Switch
            label="Include Audio"
            description="Recorded microphone audio"
            checked={includeAudio}
            onChange={setIncludeAudio}
          />
          <Switch
            label="Include Cursor Effects"
            description="Click animations and highlights"
            checked={includeCursor}
            onChange={setIncludeCursor}
          />
        </div>

        {exporting && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-surface-400">
              <span>Exporting...</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 bg-surface-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose} disabled={exporting}>
            Cancel
          </Button>
          <Button onClick={handleExport} loading={exporting}>
            Export
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
