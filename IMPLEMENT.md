# SweepOS — Linux System Maintenance App

## Context

No modern, maintained all-in-one system cleaner exists for Linux desktop. BleachBit has a dated GTK UI and is aggressive/dangerous. Stacer (the only good-looking one, Electron-based) has been abandoned since 2022. The Linux desktop market is growing (Steam Deck, Framework, Ubuntu/Fedora newcomers) and this gap is wide open.

We just manually performed every core feature in a live session: cleared 64GB of caches on SSD, recovered 47GB RAM, managed GPU VRAM/Ollama models. This app wraps those exact operations in a polished UI.

**Unique differentiator:** GPU/VRAM management + Ollama model manager. No Mac or Linux cleaner does this. ML/AI Linux users would love it.

## Project Setup

- **Name:** SweepOS
- **Location:** `/home/user/RAID/Development/Projects/portfolio/00-ACTIVE/sweepOS/`
- **Stack:** Electron 41 + React 19 + TypeScript + Tailwind 4 + electron-vite
- **Design:** Neo-Noir Glass Monitor (tokens from cash-command: `/home/user/RAID/Development/Projects/portfolio/00-ACTIVE/cash-command/src/index.css`)
- **Icons:** lucide-react
- **State:** Zustand
- **Persistence:** electron-store
- **Build:** electron-builder → .deb + AppImage
- **IPC pattern:** Modular domain handlers (ListForge pattern: one file per domain, central registry)

## Feature Modules (MVP — 8 modules)

| # | Module | Panel Name | What It Cleans/Manages |
|---|--------|-----------|----------------------|
| 1 | **Dashboard** | Home | System overview: disk, RAM, GPU, VRAM, uptime. Top reclaimable items. Quick-action buttons. |
| 2 | **Package Cache** | Dev Caches | pip, npm, conda, yarn, pnpm, bun, cargo caches |
| 3 | **AI/ML Cache** | AI Caches | HuggingFace hub, torch hub, Electron cache |
| 4 | **System Cache** | System | Thumbnails, fontconfig, mesa shader, journald logs, browser cache |
| 5 | **Trash Manager** | Trash | Desktop trash contents, size breakdown, selective/full empty |
| 6 | **GPU Monitor** | GPU | NVIDIA VRAM usage, process list with kill, page cache drop |
| 7 | **Ollama Manager** | Ollama | List models + sizes, running models, load/unload GPU, delete |
| 8 | **Smart Scan** | Scan | One-click aggregate scan across all modules, tiered clean |

### Phase 2 (post-MVP)
- Startup Manager (systemd services enable/disable)
- Large File Finder (>100MB, sortable)
- Duplicate Finder (hash-based dedup)
- Old Kernel Remover (apt autoremove wrapper)

## UI Layout

```
+--[ Custom Titlebar (draggable, frameless) ]---------------------------+
|  SweepOS logo + name              [ — ][ □ ][ × ]                    |
+------+----------------------------------------------------------------+
|      |                                                                |
| SIDE |  Content Area (React Router)                                   |
| BAR  |                                                                |
|      |  Dashboard: 3-col grid of glass stat cards                     |
| icon |  Modules: header + scan button + results table + clean button  |
|  +   |  Smart Scan: per-module progress rings + aggregate total       |
| label|                                                                |
|      |                                                                |
+------+----------------------------------------------------------------+
+--[ Status Bar ]-------------------------------------------------------+
|  Last scan: 2h ago  |  SSD: 252G/915G  |  RAM: 63/125G  |  GPU: 21G  |
+-----------------------------------------------------------------------+
```

- Sidebar: collapsible, icon+label, teal left-border on active
- Each module page wrapped in `<GlassPanel>` component
- Dashboard stat cards: circular `<ProgressRing>` for disk/RAM/VRAM fill %

## File Tree

```
sweepOS/
├── electron.vite.config.ts
├── electron-builder.yml
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── tsconfig.web.json
├── resources/
│   └── icon.png                      # 512x512 app icon
├── src/
│   ├── main/
│   │   ├── index.ts                  # App entry, createWindow, tray setup
│   │   ├── window.ts                 # BrowserWindow config, CSP headers
│   │   ├── tray.ts                   # System tray icon + context menu
│   │   └── ipc/
│   │       ├── index.ts              # registerAllHandlers() central registry
│   │       ├── system.handler.ts     # Disk, RAM, CPU, uptime queries
│   │       ├── cache.handler.ts      # Dev package cache scan/clean
│   │       ├── ai-cache.handler.ts   # HF, torch, electron cache
│   │       ├── system-cache.handler.ts # Thumbnails, journals, browser
│   │       ├── trash.handler.ts      # XDG trash management
│   │       ├── gpu.handler.ts        # nvidia-smi queries, kill procs
│   │       ├── ollama.handler.ts     # Ollama REST API
│   │       ├── smart-scan.handler.ts # Orchestrate all scans in parallel
│   │       └── settings.handler.ts   # electron-store read/write
│   ├── main/utils/
│   │   ├── exec.ts                   # Promisified child_process.execFile
│   │   ├── parser.ts                 # Parse nvidia-smi, du, df, free output
│   │   ├── paths.ts                  # XDG cache path resolution
│   │   └── safety.ts                 # Path validation, delete guards
│   ├── preload/
│   │   ├── index.ts                  # contextBridge.exposeInMainWorld('sweep', api)
│   │   └── types.ts                  # SweepAPI interface definition
│   └── renderer/
│       ├── index.html
│       ├── main.tsx                  # React entry
│       ├── App.tsx                   # Layout shell + router
│       ├── styles/
│       │   ├── globals.css           # Neo-Noir Glass design tokens
│       │   └── tailwind.css          # @tailwind directives
│       ├── components/
│       │   ├── layout/
│       │   │   ├── Sidebar.tsx
│       │   │   ├── Titlebar.tsx
│       │   │   ├── StatusBar.tsx
│       │   │   └── GlassPanel.tsx
│       │   └── shared/
│       │       ├── ProgressRing.tsx   # SVG circular progress
│       │       ├── SizeBar.tsx        # Horizontal size bar
│       │       ├── ConfirmDialog.tsx  # Modal for dangerous ops
│       │       ├── Toggle.tsx
│       │       └── DataTable.tsx      # Sortable results table
│       ├── pages/
│       │   ├── Dashboard.tsx
│       │   ├── PackageCache.tsx
│       │   ├── AiCache.tsx
│       │   ├── SystemCache.tsx
│       │   ├── Trash.tsx
│       │   ├── GpuMonitor.tsx
│       │   ├── OllamaManager.tsx
│       │   └── SmartScan.tsx
│       ├── hooks/
│       │   ├── useSystemInfo.ts      # Poll system stats
│       │   ├── useScan.ts            # Trigger scan, track progress
│       │   ├── useGpu.ts             # GPU polling
│       │   └── useSettings.ts        # electron-store bridge
│       ├── stores/
│       │   ├── scanStore.ts          # Zustand: scan state + results
│       │   └── settingsStore.ts      # Zustand: user prefs
│       └── types/
│           └── index.ts              # Shared renderer types
```

## IPC API Contract

```typescript
// Exposed as window.sweep
interface SweepAPI {
  system: {
    getDiskUsage(): Promise<DiskInfo>
    getMemoryInfo(): Promise<MemInfo>
    getGpuInfo(): Promise<GpuInfo>
    getUptime(): Promise<number>
  }
  cache: {
    scan(targets: CacheTarget[]): Promise<ScanResult[]>
    clean(targets: CacheTarget[]): Promise<CleanResult[]>
  }
  aiCache: {
    scan(): Promise<ScanResult[]>
    clean(targets: string[]): Promise<CleanResult[]>
  }
  systemCache: {
    scan(): Promise<ScanResult[]>
    clean(targets: string[]): Promise<CleanResult[]>
    vacuumJournal(maxSize: string): Promise<CleanResult>
  }
  trash: {
    scan(): Promise<TrashItem[]>
    getSize(): Promise<number>
    empty(items?: string[]): Promise<CleanResult>
  }
  gpu: {
    getProcesses(): Promise<GpuProcess[]>
    getVramInfo(): Promise<VramInfo>
    killProcess(pid: number): Promise<boolean>
    dropPageCache(): Promise<boolean>
  }
  ollama: {
    listModels(): Promise<OllamaModel[]>
    getRunning(): Promise<OllamaRunning[]>
    loadModel(name: string, keepAlive: string): Promise<boolean>
    unloadModel(name: string): Promise<boolean>
    deleteModel(name: string): Promise<boolean>
  }
  smartScan: {
    run(): Promise<SmartScanResult>
    onProgress(cb: (p: ScanProgress) => void): () => void
  }
  settings: {
    get<T>(key: string): Promise<T>
    set<T>(key: string, value: T): Promise<void>
  }
}
```

## System Commands Reference

### System Info
| Data | Command/Source |
|------|---------------|
| Disk | `df -B1 /` parse used/avail/total |
| RAM | Read `/proc/meminfo` (MemTotal, MemAvailable, Buffers, Cached) |
| GPU | `nvidia-smi --query-gpu=name,memory.total,memory.used,memory.free,temperature.gpu,utilization.gpu --format=csv,noheader,nounits` |
| GPU procs | `nvidia-smi --query-compute-apps=pid,process_name,used_gpu_memory --format=csv,noheader,nounits` |
| Uptime | Read `/proc/uptime` |

### Cache Scan (all use `du -sb <path>`)
| Cache | Path | Clean Command |
|-------|------|---------------|
| pip | `$(pip cache dir)` | `pip cache purge` |
| npm | `$(npm config get cache)` | `npm cache clean --force` |
| conda | `~/miniconda3/pkgs` | `conda clean --all -y` (source conda.sh first) |
| yarn | `$(yarn cache dir)` | `yarn cache clean` |
| pnpm | `$(pnpm store path)` | `pnpm store prune` |
| bun | `~/.bun/install/cache` | `rm -rf ~/.bun/install/cache/*` |
| cargo | `~/.cargo/registry/cache` | `rm -rf ~/.cargo/registry/cache/*` |
| HuggingFace | `~/.cache/huggingface` | `rm -rf ~/.cache/huggingface/*` |
| Torch | `~/.cache/torch` | `rm -rf ~/.cache/torch/*` |
| Electron | `~/.cache/electron` | `rm -rf ~/.cache/electron/*` |
| Thumbnails | `~/.cache/thumbnails` | `rm -rf ~/.cache/thumbnails/*` |
| Fontconfig | `~/.cache/fontconfig` | `rm -rf ~/.cache/fontconfig/*` then `fc-cache -fv` |
| Mesa shader | `~/.cache/mesa_shader_cache` | `rm -rf ~/.cache/mesa_shader_cache/*` |
| Journal | `journalctl --disk-usage` (parse) | `pkexec journalctl --vacuum-size=<size>` |
| Chrome | `~/.cache/google-chrome/Default/Cache` | `rm -rf` path |
| Brave | `~/.cache/BraveSoftware/Brave-Browser/Default/Cache` | `rm -rf` path |

### Ollama (REST API at localhost:11434)
| Operation | Endpoint |
|-----------|----------|
| List models | `GET /api/tags` |
| Running models | `GET /api/ps` |
| Load model | `POST /api/generate {"model":"name","prompt":"","keep_alive":"24h"}` |
| Unload model | `POST /api/generate {"model":"name","keep_alive":0}` |
| Delete model | `DELETE /api/delete {"name":"model:tag"}` |

### Privileged Operations
| Operation | Command | Auth Method |
|-----------|---------|-------------|
| Journal vacuum | `journalctl --vacuum-size=X` | `pkexec` (graphical prompt) |
| Drop page cache | `sh -c 'echo 3 > /proc/sys/vm/drop_caches'` | `pkexec` |
| Kill process | `kill -9 <pid>` | None (own user) or `pkexec` (other user) |

## Safety Model

### Three Tiers
| Tier | Color | UX | Examples |
|------|-------|-----|---------|
| SAFE | Green | One-click, no confirm | pip/npm/conda cache, thumbnails, fontconfig, mesa shader |
| CAUTION | Amber | Confirm dialog with details | HuggingFace models, journal vacuum, Ollama model delete, trash empty |
| DANGER | Red | Type "DELETE" to confirm | Kill GPU process, drop page cache, cargo registry |

### Safety Guards (`safety.ts`)
1. **Path allowlist only** — never delete outside `~/.cache/`, `~/.local/share/Trash/`, or tool-specific dirs
2. **Resolve symlinks** before delete, reject if target outside allowlist
3. **Reject `..`** in any path component
4. **No recursive delete** on dirs fewer than 2 levels deep
5. **Log every delete** to `~/.config/sweepOS/clean-history.json` before executing
6. **Privileged ops via `pkexec`** (graphical auth), never raw `sudo`

## Smart Scan Flow

1. User clicks "Smart Scan"
2. Main process spawns all module scans in parallel via `Promise.allSettled`
3. Each module sends progress via `webContents.send('smartScan:progress', { module, status, bytes })`
4. Renderer shows animated progress ring per module
5. Results aggregate: total reclaimable, per-module breakdown
6. Checkboxes per item: SAFE pre-checked, CAUTION/DANGER unchecked
7. "Clean Selected" triggers parallel clean
8. Post-clean summary: before/after sizes, total reclaimed

## Settings (electron-store)

```typescript
interface SweepSettings {
  general: {
    startMinimized: boolean       // false
    showTrayIcon: boolean         // true
    sidebarCollapsed: boolean     // false
  }
  scan: {
    enabledModules: string[]      // all by default
    autoCleanSafe: boolean        // false
  }
  cleaning: {
    journalMaxSize: string        // '200M'
  }
  history: {
    scans: ScanRecord[]           // last 50
    totalReclaimed: number        // lifetime bytes
  }
}
```

## Build Configuration

**electron-builder.yml:**
- appId: `com.jpm.sweepOS`
- productName: `SweepOS`
- Linux targets: `deb`, `AppImage`
- Category: `System;Utility;`
- Icon: `resources/icon.png` (512x512)
- asar: true
- Files: `src/**/*`, no native modules needed (all shell exec)

**CSP (window.ts):**
```
default-src 'self'; connect-src 'self' http://localhost:11434; style-src 'self' 'unsafe-inline'
```

## Verification Plan

1. `npm run dev` — app launches, dashboard shows real system stats
2. Each module scan returns accurate sizes (cross-check with manual `du -sb`)
3. Clean operations actually free disk (check `df` before/after)
4. GPU monitor matches `nvidia-smi` output
5. Ollama manager can list/load/unload models
6. Smart Scan aggregates correctly
7. Safety guards reject bad paths (unit test)
8. `npm run build:linux` produces working .deb
9. Installed .deb launches from app menu

## Implementation Order

1. Scaffold project (electron-vite + React + Tailwind + Zustand)
2. Design system globals.css (port Neo-Noir tokens)
3. Layout shell (Sidebar, Titlebar, StatusBar, GlassPanel, Router)
4. IPC utils (exec.ts, parser.ts, paths.ts, safety.ts)
5. Preload + types
6. Dashboard (system info handlers + UI)
7. Package Cache module (scan + clean + UI)
8. AI Cache module
9. System Cache module
10. Trash Manager module
11. GPU Monitor module
12. Ollama Manager module
13. Smart Scan orchestrator
14. Settings page + electron-store
15. App icon + electron-builder config
16. Build .deb + install + verify
