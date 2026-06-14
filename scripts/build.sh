#!/bin/bash
set -euo pipefail

echo "🔨 Building OpenScreenStudio for production..."

TARGET=${1:-all}

# Install dependencies
pnpm install

# Build frontend
echo "🏗️  Building frontend..."
pnpm build

# Build Tauri
echo "🦀 Building Tauri backend..."
case "$TARGET" in
    macos)
        pnpm tauri build --target universal-apple-darwin
        ;;
    windows)
        pnpm tauri build --target x86_64-pc-windows-msvc
        ;;
    linux)
        pnpm tauri build --target x86_64-unknown-linux-gnu
        ;;
    all)
        pnpm tauri build
        ;;
    *)
        echo "Unknown target: $TARGET"
        echo "Usage: ./scripts/build.sh [macos|windows|linux|all]"
        exit 1
        ;;
esac

echo "✅ Build complete! Bundles are in apps/desktop/src-tauri/target/release/bundle/"
