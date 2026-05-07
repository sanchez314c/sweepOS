# SweepOS — Product Requirements Document

## Overview

SweepOS is a Linux desktop system maintenance app. It fills the gap left by abandoned tools like Stacer (last updated 2022) and the dated UI of BleachBit. Think CleanMyMac, but for Linux, with GPU/VRAM management as a differentiator no competitor offers.

## Problem

Linux desktop users (Ubuntu, Fedora, Steam Deck, Framework laptop) lack a modern, maintained system cleaner. Developer and AI/ML users accumulate massive caches (pip, npm, HuggingFace, Ollama models) with no single tool to find and reclaim that space. GPU/VRAM management requires manual nvidia-smi commands.

## Target Users

1. **Linux desktop power users** — developers, sysadmins who want disk hygiene without memorizing cache paths
2. **AI/ML practitioners** — HuggingFace models, PyTorch caches, Ollama model management, GPU VRAM monitoring
3. **Linux newcomers** — Steam Deck, Framework, Ubuntu users coming from macOS who expect CleanMyMac-quality UX

## Differentiators

- GPU/VRAM process management (kill GPU processes, monitor VRAM usage)
- Ollama model manager (load/unload/delete models, VRAM allocation view)
- Developer-aware cache detection (pip, npm, conda, yarn, pnpm, bun, cargo)
- AI/ML cache detection (HuggingFace, PyTorch, Electron)
- Modern Electron UI with Neo-Noir Glass Monitor design system

## Technical Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Electron 35 |
| UI | React 19 + TypeScript 5.8 |
| Styling | Tailwind CSS 4 + Neo-Noir Glass Monitor design system |
| Build | electron-vite 3 |
| State | Zustand 5 |
| Persistence | electron-store 8 |
| Icons | lucide-react |
| Routing | react-router-dom 7.5 (HashRouter) |
| Packaging | electron-builder (deb + AppImage) |

## Architecture

### IPC Model
- **Context isolation**: ON, nodeIntegration: OFF
- **Preload bridge**: `contextBridge.exposeInMainWorld('sweep', api)` + `electronAPI` for window controls
- **Modular handlers**: One `*.handler.ts` per feature domain in `src/main/ipc/`
- **Central registry**: `registerAllHandlers()` called once at app start
- **Pattern**: `ipcMain.handle` + `ipcRenderer.invoke` (request-response)

### Security Model
- All system commands via `child_process.execFile` (no shell interpolation)
- Path allowlist in `safety.ts` — only `~/.cache/`, `~/.local/share/Trash/`, and tool-specific dirs
- Symlink resolution before any delete
- `..` traversal rejection
- Minimum depth-2 for recursive deletes
- Privileged ops via `pkexec` (graphical auth), never raw `sudo`
- Every delete logged to `~/.config/sweepOS/clean-history.json`
- CSP headers in production: `default-src 'self'; connect-src 'self' http://localhost:11434`

### Three-Tier Safety
| Tier | Color | UX | Examples |
|------|-------|-----|---------|
| SAFE | Green | One-click, no confirm | pip/npm/conda cache, thumbnails |
| CAUTION | Amber | Confirm dialog | HuggingFace models, journal vacuum |
| DANGER | Red | Type "DELETE" | Kill GPU process, drop page cache |

## Feature Modules (MVP)

### 1. Dashboard
System overview: disk usage, RAM, GPU VRAM, uptime. Stat cards with progress rings. Refresh button.

### 2. Dev Caches
Scan/clean: pip, npm, conda, yarn, pnpm, bun, cargo caches. Checkbox selection, tier badges, size bars.

### 3. AI Caches
Scan/clean: HuggingFace Hub, PyTorch Hub, Electron cache. Same UX as Dev Caches.

### 4. System Cache
Thumbnails, fontconfig, mesa shader, journald logs, browser caches. Includes journal vacuum with configurable max size.

### 5. Trash Manager
Desktop trash contents with size breakdown. Select-all/individual selection. Permanent delete with confirmation.

### 6. GPU Monitor
NVIDIA VRAM usage (progress ring), free VRAM, process list with kill buttons. Page cache drop. Requires nvidia-smi.

### 7. Ollama Manager
List all models with sizes, running models with VRAM allocation. Load/unload/delete. REST API at localhost:11434.

### 8. Smart Scan
One-click aggregate scan across all modules. Per-module progress rings during scan. Tiered result list with checkboxes. Bulk clean.

### 9. Settings
General (start minimized, tray icon), scanning (auto-clean safe), cleaning (journal max size), history (lifetime reclaimed stats).

## Phase 2 (Post-MVP)
- Startup Manager (systemd services)
- Large File Finder (>100MB)
- Duplicate Finder (hash-based)
- Old Kernel Remover

## UI Design

Neo-Noir Glass Monitor design system:
- Frameless transparent window with 20px body padding (floating effect)
- Dark gradient backgrounds (#0a0b0e to #0f1012)
- Teal accent (#14b8a6)
- Glass cards with layered shadows (no backdrop-filter reliance)
- Canonical title bar: icon + app name (teal) + tagline + about/settings + window controls
- Collapsible sidebar with section labels and teal active state
- Status bar: green indicator + status + module count | version

## Build Targets

- `.deb` — Ubuntu/Debian installation
- `.AppImage` — Universal Linux binary
- App ID: `com.jpm.sweepOS`
- Category: `System;Utility;`

## Success Metrics

1. App launches and shows accurate system stats
2. Each module scan returns correct sizes (verified against manual `du -sb`)
3. Clean operations actually free disk space
4. GPU monitor matches nvidia-smi output
5. Ollama manager can list/load/unload/delete models
6. Smart Scan aggregates correctly across all modules
7. Safety guards reject paths outside allowlist
8. Built .deb installs and launches from app menu
