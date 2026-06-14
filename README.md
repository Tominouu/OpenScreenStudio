# OpenScreenStudio

> Modern open-source alternative to Screen Studio — cross-platform screen recording with automatic video production.

## Features

- **Screen Capture** — Full screen, specific window, or custom region. Multi-monitor support.
- **Smart Zoom** — Automatic zoom on clicks and interactions, with configurable easing.
- **Cursor Effects** — Halo, click animations, wave on click, highlight circle.
- **Smooth Camera** — Virtual camera system with Bézier/spring/cubic interpolation.
- **Auto-Editing** — Timeline analysis detects clicks, pauses, and zones of interest.
- **Export Presets** — Optimized for YouTube (16:9), TikTok/Shorts/Reels (9:16), LinkedIn (1:1).
- **Formats** — MP4, MOV, GIF. Codecs: H.264, H.265, AV1. Resolutions: 1080p, 1440p, 4K.
- **Keyboard Shortcuts** — Global hotkeys for recording controls.
- **Plugin System** — Extensible via hooks in the capture/render pipeline.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop Framework | [Tauri v2](https://v2.tauri.app/) |
| Frontend | React 18 + TypeScript + Tailwind CSS |
| State Management | Zustand |
| Backend | Rust |
| Video Processing | FFmpeg |
| Database | SQLite (via rusqlite) |
| Build | Vite + Cargo |

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for the complete architecture documentation.

```
apps/desktop/src/          ← React frontend
apps/desktop/src-tauri/    ← Rust backend
packages/shared/           ← Shared types and utilities
```

## Getting Started

### Prerequisites

- Node.js >= 20
- pnpm >= 9
- Rust >= 1.77
- FFmpeg (for video encoding)

### Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/OpenScreenStudio.git
cd OpenScreenStudio

# Install dependencies
pnpm install

# Start development
pnpm dev
```

### Platform-specific dependencies

**macOS:**
```bash
xcode-select --install
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install -y \
  libwebkit2gtk-4.1-dev \
  libappindicator3-dev \
  librsvg2-dev \
  patchelf \
  libxdo-dev
```

**Windows:**
- Install [Microsoft Visual Studio Build Tools](https://visualstudio.microsoft.com/downloads/#build-tools-for-visual-studio-2022)
- Install [WebView2](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) (included in Windows 11)

## Development

```bash
# Start Tauri dev server
pnpm tauri dev

# Build for production
pnpm tauri build

# Run Rust tests
cargo test -p openscreenstudio

# Lint
pnpm lint
```

## Roadmap

- **v0.1** — MVP: capture, basic timeline, smart zoom, export MP4
- **v0.5** — Advanced auto-editing, captions (Whisper), GIF export
- **v1.0** — Commercial product: audio, multi-track, plugins API
- **v2.0** — AI assistant: auto-analysis, chaptering, smart suggestions

## License

MIT
