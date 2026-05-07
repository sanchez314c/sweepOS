# SweepOS

Linux system maintenance app. CleanMyMac for Linux, with GPU/VRAM management as the differentiator.

## Stack
- Electron 41 + React 19 + TypeScript + Tailwind 4 + electron-vite
- Zustand for state, electron-store for persistence
- lucide-react icons
- electron-builder for .deb + AppImage

## Design System
Neo-Noir Glass Monitor. Port tokens from cash-command:
`/home/user/RAID/Development/Projects/portfolio/00-ACTIVE/cash-command/src/index.css`

Dark mode only. Glass panels, teal accent, micro-interactions.

## Architecture
- Modular IPC: one handler file per feature domain (`src/main/ipc/*.handler.ts`)
- Central registry: `src/main/ipc/index.ts` calls `registerAllHandlers()`
- Preload exposes typed API via `contextBridge.exposeInMainWorld('sweep', api)`
- Context isolation ON, nodeIntegration OFF
- All system ops via `child_process.execFile` (never `exec` with shell interpolation)
- Safety guards in `src/main/utils/safety.ts`: path allowlist, symlink resolution, delete logging

## Build Spec
Full implementation plan in `IMPLEMENT.md`. Contains:
- 8 MVP feature modules with exact Linux commands each uses
- Complete file tree
- Typed IPC API contract
- Three-tier safety model (SAFE/CAUTION/DANGER)
- Smart Scan orchestration flow
- Settings schema
- Build configuration
- 16-step implementation order

## Key Rules
- NEVER delete outside allowlisted paths (~/.cache/, ~/.local/share/Trash/, tool-specific dirs)
- Privileged ops (journal vacuum, page cache drop) via `pkexec`, never raw `sudo`
- Log every delete to ~/.config/sweepOS/clean-history.json before executing
- Ollama integration via REST API (localhost:11434), not CLI
- GPU management via nvidia-smi CSV output parsing
