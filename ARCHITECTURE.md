# OpenScreenStudio — Architecture Globale

## Vision

OpenScreenStudio est une alternative moderne, open-source et multiplateforme à Screen Studio. L'application permet d'enregistrer son écran et d'obtenir automatiquement une vidéo professionnelle montée, avec zooms intelligents, animations de curseur, et exports optimisés.

## Principes Architecturaux

1. **Separation of Concerns** — Couches strictes : UI ↔ IPC ↔ Backend
2. **Event-Driven** — La timeline est une séquence d'événements, le rendu est un pipeline
3. **Offline-First** — Tout le traitement est local, pas de dépendance cloud
4. **Plugin-Ready** — Architecture extensible dès le premier jour
5. **Performance** — 60 FPS capture, rendu asynchrone, GPU accéléré

---

## Stack Technologique

| Couche | Technologie | Justification |
|--------|------------|---------------|
| Desktop Framework | **Tauri v2** | 10x plus léger qu'Electron (~5MB vs ~150MB), accès natif via Rust, sandboxing, sécurité |
| Frontend | **React 18 + TypeScript** | Écosystème mature, typage fort, réutilisabilité des composants |
| Rendu UI | **Tailwind CSS** | Utility-first, design system cohérent, builds optimisés |
| State Management | **Zustand** | Léger (~1KB), pas de boilerplate, performant, hooks natifs |
| Backend | **Rust** | Zero-cost abstractions, mémoire sûre, FFI direct avec APIs système |
| Video Processing | **FFmpeg** | Standard industriel, support H264/H265/AV1, GPU accélération |
| Base de données | **SQLite** | Embarqué, zéro configuration, fiable, via `rusqlite` |
| Build | **Vite** | HMR instantané, builds optimisés, support Tauri natif |
| Capture Écran | **Core Graphics** (macOS) / **DXGI** (Windows) / **PipeWire** (Linux) | APIs natives, performance maximale |

---

## Diagramme d'Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        UI Layer (React)                              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │ Recorder  │ │ Timeline │ │ Preview  │ │ Settings │ │ Dashboard│  │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘  │
│       │            │            │            │            │         │
│  ┌────┴────────────┴────────────┴────────────┴────────────┴──────┐ │
│  │                     Stores (Zustand)                          │ │
│  │  recording | timeline | projects | settings | ui              │ │
│  └───────────────────────────┬──────────────────────────────────┘ │
│                              │                                    │
│  ┌───────────────────────────┴──────────────────────────────────┐ │
│  │                    Tauri IPC Bridge                          │ │
│  │   invoke() → commands.rs   |   events (listen/emit)          │ │
│  └───────────────────────────┬──────────────────────────────────┘ │
├──────────────────────────────┼────────────────────────────────────┤
│                      Rust Backend                                 │
│  ┌───────────────────────────┴──────────────────────────────────┐ │
│  │                     Core Engine                              │ │
│  │  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐ │ │
│  │  │ Capture   │──▶│ Analyze   │──▶│ Timeline  │──▶│ Render   │ │ │
│  │  │ Module   │   │ Module   │   │ Engine   │   │ Pipeline │ │ │
│  │  └──────────┘   └──────────┘   └──────────┘   └──────────┘ │ │
│  │                                                              │ │
│  │  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐ │ │
│  │  │ Effects   │   │ Export    │   │ Plugins  │   │ FFmpeg   │ │ │
│  │  │ Engine   │   │ Module   │   │ Runtime  │   │ Wrapper  │ │ │
│  │  └──────────┘   └──────────┘   └──────────┘   └──────────┘ │ │
│  └──────────────────────────────────────────────────────────────┘ │
│  ┌──────────┐   ┌──────────┐   ┌──────────────────────────────┐  │
│  │ SQLite    │   │ Platform  │   │   OS Native APIs             │  │
│  │ Database  │   │ Services │   │ Screen | Audio | Input       │  │
│  └──────────┘   └──────────┘   └──────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────┘
```

---

## Flux de Données (Pipeline)

```
RECORDING PHASE
┌──────────┐    ┌──────────┐    ┌──────────┐
│ Screen    │    │ Mouse     │    │ Keyboard │
│ Capture   │    │ Events    │    │ Events   │
└────┬─────┘    └────┬─────┘    └────┬─────┘
     │               │               │
     ▼               ▼               ▼
┌──────────────────────────────────────────┐
│         Raw Recording Buffer              │
│  - Video frames (RGBA, timestamps)        │
│  - Input events (mouse, keyboard)         │
│  - Audio samples                           │
└────────────────┬─────────────────────────┘
                 │
                 ▼
POST-PRODUCTION PHASE
┌──────────────────────────────────────────┐
│           Timeline Analyzer               │
│  - Detect clicks, pauses, movements      │
│  - Identify zones of interest            │
│  - Generate keyframes                    │
└────────────────┬─────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────┐
│           Effects Generator               │
│  - Smart zoom regions                    │
│  - Camera movement (smooth interpolation)│
│  - Cursor effects (halo, click anim)     │
│  - Apply easing curves                   │
└────────────────┬─────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────┐
│           Render Pipeline                 │
│  - Compose frames with effects           │
│  - Encode video (H264/H265/AV1)          │
│  - Mix audio                             │
│  - Apply export preset (crop, resize)    │
└────────────────┬─────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────┐
│              Export Module                │
│  - Write output file                     │
│  - Generate GIF if needed                │
│  - Save project metadata                 │
└──────────────────────────────────────────┘
```

---

## Structure des Répertoires

```
OpenScreenStudio/
├── apps/
│   └── desktop/                          # Application Tauri principale
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       ├── tailwind.config.ts
│       ├── index.html
│       ├── src/                          # Frontend React
│       │   ├── main.tsx
│       │   ├── App.tsx
│       │   ├── index.css
│       │   ├── components/               # Composants UI
│       │   │   ├── layout/               # Shell, Sidebar, TitleBar
│       │   │   ├── recorder/             # Overlay, SourcePicker, Controls
│       │   │   ├── timeline/             # Timeline, Tracks, Clips
│       │   │   ├── viewer/               # Preview, Player
│       │   │   ├── effects/              # Panels de configuration
│       │   │   ├── export/               # Dialog, Presets, Progress
│       │   │   ├── settings/             # Panels de paramètres
│       │   │   └── ui/                   # Design system (Button, Slider...)
│       │   ├── pages/                    # Routes
│       │   ├── hooks/                    # Custom hooks
│       │   ├── stores/                   # Zustand stores
│       │   ├── types/                    # TypeScript types
│       │   ├── lib/                      # Utilitaires, wrappers IPC
│       │   └── styles/                   # CSS global, animations
│       └── src-tauri/                    # Backend Rust
│           ├── Cargo.toml
│           ├── tauri.conf.json
│           ├── capabilities/
│           ├── icons/
│           └── src/
│               ├── main.rs
│               ├── lib.rs
│               ├── capture/              # Capture écran/audio/input
│               │   ├── mod.rs
│               │   ├── screen.rs
│               │   ├── audio.rs
│               │   └── input.rs
│               ├── timeline/             # Timeline et analyse
│               │   ├── mod.rs
│               │   ├── event.rs
│               │   ├── track.rs
│               │   └── analyzer.rs
│               ├── effects/              # Zooms, curseur, caméra
│               │   ├── mod.rs
│               │   ├── zoom.rs
│               │   ├── cursor.rs
│               │   ├── camera.rs
│               │   └── easing.rs
│               ├── render/               # Pipeline de rendu
│               │   ├── mod.rs
│               │   ├── encoder.rs
│               │   ├── pipeline.rs
│               │   └── ffmpeg.rs
│               ├── export/               # Export et presets
│               │   ├── mod.rs
│               │   ├── presets.rs
│               │   └── social.rs
│               ├── db/                   # Base de données
│               │   ├── mod.rs
│               │   ├── migrations.rs
│               │   └── models.rs
│               ├── ai/                   # Module IA (futur)
│               │   ├── mod.rs
│               │   ├── transcription.rs
│               │   └── analyzer.rs
│               ├── plugins/              # Système de plugins
│               │   ├── mod.rs
│               │   └── runtime.rs
│               └── commands/             # Commandes Tauri IPC
│                   ├── mod.rs
│                   ├── recording.rs
│                   ├── timeline.rs
│                   ├── export.rs
│                   ├── project.rs
│                   └── settings.rs
├── packages/
│   └── shared/                           # Types et utilitaires partagés
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── index.ts
│           ├── types/
│           │   ├── recording.ts
│           │   ├── timeline.ts
│           │   ├── effects.ts
│           │   ├── export.ts
│           │   ├── project.ts
│           │   ├── settings.ts
│           │   └── plugin.ts
│           └── utils/
│               ├── easing.ts
│               ├── time.ts
│               └── geometry.ts
├── plugins/                              # Plugins installés (exemples)
│   └── README.md
├── scripts/                              # Scripts build/dev
│   ├── dev.sh
│   └── build.sh
├── .github/
│   └── workflows/
│       └── ci.yml
├── package.json                          # Racine du monorepo
├── pnpm-workspace.yaml
├── turbo.json
├── ARCHITECTURE.md
└── README.md
```

---

## Modèles de Données

### SQLite Schema

```sql
-- Projets
CREATE TABLE projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    fps INTEGER NOT NULL DEFAULT 60,
    duration REAL NOT NULL DEFAULT 0,
    thumbnail_path TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Enregistrements bruts
CREATE TABLE recordings (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    audio_path TEXT,
    cursor_data_path TEXT NOT NULL,
    keyboard_data_path TEXT,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    fps INTEGER NOT NULL,
    duration REAL NOT NULL,
    source_type TEXT NOT NULL CHECK(source_type IN ('screen', 'window', 'region')),
    source_id TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Timeline events
CREATE TABLE timeline_events (
    id TEXT PRIMARY KEY,
    recording_id TEXT NOT NULL REFERENCES recordings(id) ON DELETE CASCADE,
    track_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    timestamp REAL NOT NULL,
    duration REAL NOT NULL DEFAULT 0,
    data TEXT NOT NULL, -- JSON data
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Tracks
CREATE TABLE tracks (
    id TEXT PRIMARY KEY,
    recording_id TEXT NOT NULL REFERENCES recordings(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    track_type TEXT NOT NULL CHECK(track_type IN ('video','audio','cursor','effects','captions')),
    order_index INTEGER NOT NULL DEFAULT 0,
    visible INTEGER NOT NULL DEFAULT 1,
    locked INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Exports
CREATE TABLE exports (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    recording_id TEXT REFERENCES recordings(id) ON DELETE SET NULL,
    format TEXT NOT NULL CHECK(format IN ('mp4','mov','gif')),
    codec TEXT CHECK(codec IN ('h264','h265','av1')),
    resolution TEXT NOT NULL CHECK(resolution IN ('1080p','1440p','4k')),
    preset TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER NOT NULL DEFAULT 0,
    duration REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','processing','completed','failed')),
    error_message TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    completed_at TEXT
);

-- Settings
CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

### TypeScript Types (Core)

```typescript
// Timeline Event
interface TimelineEvent {
  id: string;
  timestamp: number;      // seconds
  duration: number;       // seconds (0 for instant events)
  type: EventType;
  data: Record<string, unknown>;
}

type EventType =
  | 'mouse_move'
  | 'click'
  | 'right_click'
  | 'double_click'
  | 'scroll'
  | 'key_down'
  | 'key_up'
  | 'region_change'
  | 'pause'
  | 'zoom'
  | 'camera_move'
  | 'effect';

// Track
interface Track {
  id: string;
  name: string;
  type: TrackType;
  events: TimelineEvent[];
  visible: boolean;
  locked: boolean;
  order: number;
}

type TrackType = 'video' | 'audio' | 'cursor' | 'effects' | 'captions';

// Recording
interface Recording {
  id: string;
  projectId: string;
  filePath: string;
  width: number;
  height: number;
  fps: number;
  duration: number;
  sourceType: 'screen' | 'window' | 'region';
  cursorData: CursorEvent[];
  keyboardData?: KeyboardEvent[];
}

// Cursor Event
interface CursorEvent {
  timestamp: number;
  type: 'move' | 'click' | 'right_click' | 'double_click' | 'scroll';
  x: number;
  y: number;
  button?: number;
  scrollDelta?: { x: number; y: number };
}

// Export Preset
interface ExportPreset {
  id: string;
  name: string;
  platform: 'youtube' | 'tiktok' | 'shorts' | 'instagram_reel' | 'linkedin' | 'custom';
  width: number;
  height: number;
  fps: number;
  codec: 'h264' | 'h265' | 'av1';
  format: 'mp4' | 'mov' | 'gif';
  bitrate: number;
  crop?: { x: number; y: number; width: number; height: number };
}
```

---

## APIs Internes (Tauri Commands)

```typescript
// Recording
startRecording(options: RecordingOptions): Promise<string>   // returns recording ID
stopRecording(): Promise<Recording>
pauseRecording(): Promise<void>
resumeRecording(): Promise<void>
getAvailableSources(): Promise<CaptureSource[]>

// Timeline
analyzeTimeline(recordingId: string): Promise<TimelineAnalysis>
getTimeline(recordingId: string): Promise<Track[]>
updateTimeline(tracks: Track[]): Promise<void>
generateKeyframes(recordingId: string, effects: EffectConfig): Promise<void>

// Effects
applySmartZoom(recordingId: string, config: ZoomConfig): Promise<void>
applyCursorEffects(recordingId: string, config: CursorConfig): Promise<void>
applySmoothCamera(recordingId: string, config: CameraConfig): Promise<void>
previewEffect(recordingId: string, timestamp: number): Promise<string> // returns frame as base64

// Export
exportVideo(recordingId: string, options: ExportOptions): Promise<string> // returns export ID
getExportProgress(exportId: string): Promise<ExportProgress>
cancelExport(exportId: string): Promise<void>
getExportPresets(): Promise<ExportPreset[]>

// Projects
createProject(name: string, options?: ProjectOptions): Promise<Project>
getProjects(): Promise<Project[]>
getProject(id: string): Promise<Project>
deleteProject(id: string): Promise<void>

// Settings
getSetting(key: string): Promise<string>
setSetting(key: string, value: string): Promise<void>
getAllSettings(): Promise<Record<string, string>>
```

---

## Pipeline de Rendu

```
Raw Frames + Events
        │
        ▼
┌───────────────┐
│  Frame Decoder│  ← FFmpeg decode raw video
└───────┬───────┘
        │
        ▼
┌───────────────┐
│  Analyzer     │  ← Détection clics, zones, pauses
└───────┬───────┘
        │
        ▼
┌───────────────┐
│ Keyframe Gen  │  ← Génération keyframes caméra
└───────┬───────┘
        │
        ▼
┌───────────────┐
│ Effect Engine │  ← Application effets par frame
│  ┌─────────┐  │
│  │ Zoom    │  │  ← Redimensionnement intelligent
│  ├─────────┤  │
│  │ Camera  │  │  ← Mouvements fluides (Bézier)
│  ├─────────┤  │
│  │ Cursor  │  │  ← Halo, clic, cercle
│  ├─────────┤  │
│  │ Overlay │  │  ← Substrats, légendes
│  └─────────┘  │
└───────┬───────┘
        │
        ▼
┌───────────────┐
│  Frame        │
│  Compositor   │  ← Composition couches
└───────┬───────┘
        │
        ▼
┌───────────────┐
│  Encoder      │  ← FFmpeg encoding (H264/H265/AV1)
└───────┬───────┘
        │
        ▼
┌───────────────┐
│  Muxer        │  ← Audio + Video + Metadata
└───────┬───────┘
        │
        ▼
    Output File
```

---

## Sécurité & Permissions

### Tauri v2 Capabilities

```json
{
  "identifier": "default",
  "windows": ["main"],
  "permissions": [
    "core:default",
    "shell:allow-open",
    "dialog:allow-save",
    "fs:allow-read",
    "fs:allow-write",
    "path:default",
    {
      "identifier": "http:default",
      "allow": [{ "url": "https://api.openai.com/**" }]
    }
  ]
}
```

### OS-Level Permissions

- **macOS**: Screen Recording, Accessibility (input monitoring), Microphone
- **Windows**: DXGI capture, keyboard/mouse hook
- **Linux**: PipeWire, X11/extensions

---

## Performance Targets

| Métrique | Objectif | Technique |
|----------|----------|-----------|
| Capture FPS | 60 FPS minimum | APIs natives, buffer ring |
| CPU Usage | < 15% idle | Encodage matériel GPU |
| Memory | < 500MB pour 1h | Streaming disque, buffer circulaire |
| Export Time | < 2x video length | GPU encoding, pipeline parallèle |
| App Startup | < 2s | Lazy loading, code splitting |
| Timeline Scrubbing | 60 FPS | Génération de vignettes, cache |

---

## Plugins Architecture

```typescript
interface Plugin {
  id: string;
  name: string;
  version: string;
  
  // Hooks dans le pipeline
  hooks: {
    onCaptureFrame?: (frame: VideoFrame) => VideoFrame;
    onTimelineAnalyze?: (events: TimelineEvent[]) => TimelineEvent[];
    onRenderFrame?: (frame: VideoFrame, context: RenderContext) => VideoFrame;
    onExportStart?: (options: ExportOptions) => ExportOptions;
  };
  
  // UI Components (via WebView)
  ui?: {
    panel?: React.ComponentType;
    settings?: React.ComponentType;
  };
  
  // Storage
  storage?: Record<string, unknown>;
}
```

---

## Plan de Développement

### Phase 1 — MVP (Version 0.1) — 8-10 semaines

| Étape | Durée | Livrables |
|-------|-------|-----------|
| Setup projet | 1 sem | Structure Tauri + React + build |
| Capture écran | 2 sem | Capture plein écran, fenêtre, région, multi-moniteur |
| Capture entrées | 1 sem | Souris (position, clics, scroll), clavier |
| Timeline brute | 1 sem | Stockage événements, buffer vidéo |
| Analyse basique | 1 sem | Détection clics, pauses, mouvements |
| Smart zoom | 1.5 sem | Zoom sur clics, easing, recentrage |
| Curseur effets | 0.5 sem | Halo, animation clic |
| Smooth camera | 1 sem | Caméra virtuelle, interpolation Bézier |
| Export basique | 1 sem | MP4 H264, presets YouTube/TikTok |
| UI complète | 2 sem | Dashboard, Timeline, Settings |
| Tests & polish | 1 sem | Tests cross-platform, bugs |

### Phase 2 — Montage Automatique Avancé (Version 0.5) — 6-8 semaines

| Étape | Durée |
|-------|-------|
| Détection de zones intelligente | 2 sem |
| Suppression de silences automatique | 1 sem |
| Transitions fluides | 1 sem |
| Sous-titres automatiques (Whisper) | 2 sem |
| Export GIF et MOV | 1 sem |
| Améliorations UI/UX | 1 sem |

### Phase 3 — Produit Commercialisable (Version 1.0) — 6-8 semaines

| Étape | Durée |
|-------|-------|
| Audio capture et mixage | 1.5 sem |
| Multi-track editing dans UI | 2 sem |
| Presets réseaux sociaux avancés | 1 sem |
| Plugins API | 1.5 sem |
| Performance optimization | 1 sem |
| Crash recovery & error handling | 1 sem |

### Phase 4 — Assistant IA Complet (Version 2.0) — 8-10 semaines

| Étape | Durée |
|-------|-------|
| Module IA : analyse vidéo | 3 sem |
| Suggestions intelligentes | 2 sem |
| Chapitrage auto | 1 sem |
| Titres et transitions auto | 1 sem |
| Assistant voix | 2 sem |

---

## Risques Techniques

| Risque | Impact | Probabilité | Mitigation |
|--------|--------|-------------|------------|
| Performance capture multi-moniteurs | Élevé | Moyenne | Streaming disque, buffer ring asynchrone |
| Latence rendu temps réel | Élevé | Moyenne | Pré-calcul keyframes, cache frame tiles |
| Compatibilité Linux (Wayland/Wayland) | Moyen | Haute | Abstraction platform avec fallback X11 |
| Taille binaire excessive | Faible | Basse | FFmpeg dynamic linking, stripping |
| Précision timeline audio/video | Élevé | Moyenne | Timestamps monotonic, drift correction |
| Sécurité input monitoring | Moyen | Haute | Permissions granulaires, sandboxing |
| Whisper.cpp intégration | Moyen | Moyenne | Plugin IA séparé, communication IPC |

---

## Tests

- **Rust**: `cargo test` — tests unitaires et d'intégration
- **Frontend**: Vitest + Testing Library
- **E2E**: Playwright + Tauri's WebDriver
- **Performance**: Custom benchmark suite
- **Cross-platform**: CI matrix (macOS, Windows, Linux)
