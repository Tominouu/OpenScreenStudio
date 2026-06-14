import { useState } from 'react';
import { Switch } from '@/components/ui/Switch';
import { Slider } from '@/components/ui/Slider';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useUIStore } from '@/stores/ui-store';

type PanelTab = 'zoom' | 'cursor' | 'camera';

export function EffectsPanel() {
  const [activeTab, setActiveTab] = useState<PanelTab>('zoom');
  const { setEffectsPanelOpen } = useUIStore();

  return (
    <div className="glass-panel rounded-2xl p-4 animate-slide-up h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-surface-200">Effects</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setEffectsPanelOpen(false)}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 bg-surface-800 rounded-xl p-1">
        {[
          { id: 'zoom', label: 'Zoom' },
          { id: 'cursor', label: 'Cursor' },
          { id: 'camera', label: 'Camera' },
        ].map((tab) => (
          <button
            key={tab.id}
            className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTab === tab.id
                ? 'bg-surface-700 text-surface-100'
                : 'text-surface-500 hover:text-surface-300'
            }`}
            onClick={() => setActiveTab(tab.id as PanelTab)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'zoom' && <ZoomSettings />}
      {activeTab === 'cursor' && <CursorSettings />}
      {activeTab === 'camera' && <CameraSettings />}
    </div>
  );
}

function ZoomSettings() {
  const [enabled, setEnabled] = useState(true);
  const [factor, setFactor] = useState(1.5);
  const [duration, setDuration] = useState(0.4);
  const [hold, setHold] = useState(1.2);

  return (
    <div className="space-y-4">
      <Switch
        label="Smart Zoom"
        description="Auto-zoom on clicks and interactions"
        checked={enabled}
        onChange={setEnabled}
      />
      {enabled && (
        <>
          <Slider
            label="Zoom Factor"
            value={factor}
            min={1.0}
            max={3.0}
            step={0.1}
            onChange={setFactor}
            formatValue={(v) => `${v.toFixed(1)}x`}
          />
          <Slider
            label="Zoom Duration"
            value={duration}
            min={0.1}
            max={1.0}
            step={0.1}
            onChange={setDuration}
            formatValue={(v) => `${(v * 1000).toFixed(0)}ms`}
          />
          <Slider
            label="Hold Duration"
            value={hold}
            min={0.5}
            max={3.0}
            step={0.1}
            onChange={setHold}
            formatValue={(v) => `${v.toFixed(1)}s`}
          />
        </>
      )}
    </div>
  );
}

function CursorSettings() {
  const [enabled, setEnabled] = useState(true);
  const [highlight, setHighlight] = useState(true);
  const [wave, setWave] = useState(true);

  return (
    <div className="space-y-4">
      <Switch
        label="Cursor Effects"
        description="Highlight cursor position and clicks"
        checked={enabled}
        onChange={setEnabled}
      />
      {enabled && (
        <>
          <Switch
            label="Highlight Circle"
            description="Show circle around cursor"
            checked={highlight}
            onChange={setHighlight}
          />
          <Switch
            label="Wave on Click"
            description="Show ripple wave animation on click"
            checked={wave}
            onChange={setWave}
          />
          <Select
            label="Click Animation"
            value="ripple"
            options={[
              { value: 'ripple', label: 'Ripple' },
              { value: 'pulse', label: 'Pulse' },
              { value: 'flash', label: 'Flash' },
              { value: 'none', label: 'None' },
            ]}
            onChange={() => {}}
          />
        </>
      )}
    </div>
  );
}

function CameraSettings() {
  const [enabled, setEnabled] = useState(true);
  const [smoothness, setSmoothness] = useState(0.5);

  return (
    <div className="space-y-4">
      <Switch
        label="Smooth Camera"
        description="Fluid camera movements with interpolation"
        checked={enabled}
        onChange={setEnabled}
      />
      {enabled && (
        <>
          <Select
            label="Interpolation"
            value="spring"
            options={[
              { value: 'spring', label: 'Spring' },
              { value: 'bezier', label: 'Bézier' },
              { value: 'cubic', label: 'Cubic' },
            ]}
            onChange={() => {}}
          />
          <Slider
            label="Smoothness"
            value={smoothness}
            min={0}
            max={1}
            step={0.1}
            onChange={setSmoothness}
          />
          <Slider
            label="Stiffness"
            value={100}
            min={10}
            max={300}
            step={10}
            onChange={() => {}}
          />
          <Slider
            label="Damping"
            value={10}
            min={1}
            max={30}
            step={1}
            onChange={() => {}}
          />
        </>
      )}
    </div>
  );
}
