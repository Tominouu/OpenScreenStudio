#!/bin/bash
set -euo pipefail

echo "🚀 Starting OpenScreenStudio development environment..."

# Check prerequisites
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm not found. Install: npm install -g pnpm"
    exit 1
fi

if ! command -v cargo &> /dev/null; then
    echo "❌ cargo not found. Install: https://rustup.rs/"
    exit 1
fi

if ! command -v ffmpeg &> /dev/null; then
    echo "⚠️  ffmpeg not found. Install: brew install ffmpeg (macOS) or apt install ffmpeg (Linux)"
fi

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Run Tauri dev
echo "🖥️  Starting Tauri development server..."
pnpm tauri dev
