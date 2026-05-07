# SweepOS Wire Audit Report

Generated: 2026-05-07

## Complete Wire Map

| IPC Channel | Preload Method | Renderer Caller |
|---|---|---|
| `system:getDiskUsage` | `window.sweep.system.getDiskUsage()` | `useSystemInfo.ts:23` |
| `system:getMemoryInfo` | `window.sweep.system.getMemoryInfo()` | `useSystemInfo.ts:24` |
| `system:getGpuInfo` | `window.sweep.system.getGpuInfo()` | `useSystemInfo.ts:25` |
| `system:getUptime` | `window.sweep.system.getUptime()` | `useSystemInfo.ts:26` |
| `cache:scan` | `window.sweep.cache.scan()` | `useScan.ts:23` |
| `cache:clean` | `window.sweep.cache.clean(targets)` | `useScan.ts:34`, `SmartScan.tsx:97` |
| `aiCache:scan` | `window.sweep.aiCache.scan()` | `useScan.ts:55` |
| `aiCache:clean` | `window.sweep.aiCache.clean(ids)` | `useScan.ts:65`, `SmartScan.tsx:99` |
| `systemCache:scan` | `window.sweep.systemCache.scan()` | `useScan.ts:86` |
| `systemCache:clean` | `window.sweep.systemCache.clean(ids)` | `useScan.ts:96`, `SmartScan.tsx:102` |
| `systemCache:vacuumJournal` | `window.sweep.systemCache.vacuumJournal(maxSize)` | `SystemCache.tsx:46`, `SmartScan.tsx:103` |
| `trash:scan` | `window.sweep.trash.scan()` | `Trash.tsx:26` |
| `trash:getSize` | `window.sweep.trash.getSize()` | `Trash.tsx:27` |
| `trash:empty` | `window.sweep.trash.empty(items?)` | `Trash.tsx:57,59`, `SmartScan.tsx:105` |
| `gpu:getProcesses` | `window.sweep.gpu.getProcesses()` | `useGpu.ts:12` |
| `gpu:getVramInfo` | `window.sweep.gpu.getVramInfo()` | `useGpu.ts:13` |
| `gpu:killProcess` | `window.sweep.gpu.killProcess(pid)` | `GpuMonitor.tsx:24` |
| `gpu:dropPageCache` | `window.sweep.gpu.dropPageCache()` | `GpuMonitor.tsx:35` |
| `ollama:listModels` | `window.sweep.ollama.listModels()` | `OllamaManager.tsx:26` |
| `ollama:getRunning` | `window.sweep.ollama.getRunning()` | `OllamaManager.tsx:27` |
| `ollama:loadModel` | `window.sweep.ollama.loadModel(name, keepAlive)` | `OllamaManager.tsx:43` |
| `ollama:unloadModel` | `window.sweep.ollama.unloadModel(name)` | `OllamaManager.tsx:53` |
| `ollama:deleteModel` | `window.sweep.ollama.deleteModel(name)` | `OllamaManager.tsx:63` |
| `smartScan:run` | `window.sweep.smartScan.run()` | `SmartScan.tsx:43,109` |
| `smartScan:progress` (push) | `window.sweep.smartScan.onProgress(cb)` | `SmartScan.tsx:31` |
| `settings:get` | `window.sweep.settings.get(key)` | `useSettings.ts:8` |
| `settings:set` | `window.sweep.settings.set(key, value)` | `useSettings.ts:16` |
| `window-minimize` | `window.electronAPI.windowMinimize()` | `Titlebar.tsx:38` |
| `window-maximize` | `window.electronAPI.windowMaximize()` | `Titlebar.tsx:44` |
| `window-close` | `window.electronAPI.windowClose()` | `Titlebar.tsx:50` |
| `open-external` | `window.electronAPI.openExternal(url)` | `AboutModal.tsx:31` |

**Total wires traced: 31** (27 request-response + 1 push event + 3 window controls verified as separate electronAPI namespace)

---

## Dead Wires Found

None.

Every `ipcMain.handle` registration has a matching preload method and at least one renderer caller.

---

## Orphaned Preload Methods Found

None.

Every method exposed via `contextBridge` is called from renderer code.

---

## Missing Handlers Found

None.

Every `window.sweep.*` and `window.electronAPI.*` call in the renderer resolves to a registered `ipcMain.handle`.

---

## Type Mismatches Fixed

### `cache:scan` — Dead `targets` argument

**Problem:** Preload exposed `cache.scan(targets: unknown[])`, type definition declared `scan(targets: CacheTarget[]): Promise<ScanResult[]>`, and renderer called `cache.scan([])` passing an empty array. The `cache:scan` handler (`cache.handler.ts:91`) ignores all arguments entirely — it always scans all `DEV_CACHES` and never accepts a filter list.

**Root cause:** The handler was designed to auto-scan all caches. The `targets` parameter was a leftover from an earlier design where the caller could filter which caches to scan. That design was abandoned in the handler but never cleaned up in the preload or type definition.

**Fix applied:**
- `src/preload/index.ts`: `scan(targets) → scan()` — removed dead parameter
- `src/renderer/types/index.ts`: `scan(targets: CacheTarget[]) → scan()` — corrected type signature
- `src/renderer/hooks/useScan.ts`: `cache.scan([]) → cache.scan()` — removed dead empty-array arg

**Files changed:**
- `src/preload/index.ts`
- `src/renderer/types/index.ts`
- `src/renderer/hooks/useScan.ts`

---

## Window Control Verification

All four `window.electronAPI` methods confirmed fully wired:

| Method | Main handler | Preload | Renderer |
|---|---|---|---|
| `windowMinimize` | `window.ts:58` | `preload/index.ts:61` | `Titlebar.tsx:38` |
| `windowMaximize` | `window.ts:59` | `preload/index.ts:62` | `Titlebar.tsx:44` |
| `windowClose` | `window.ts:66` | `preload/index.ts:63` | `Titlebar.tsx:50` |
| `openExternal` | `window.ts:67` | `preload/index.ts:64` | `AboutModal.tsx:31` |

`openExternal` validates protocol (http/https/mailto only) before calling `shell.openExternal`. Correct.

---

## Build Verification

`npm run build` completed clean after fixes. Zero TypeScript errors, zero warnings.

```
✓ main: 36.09 kB
✓ preload: 2.33 kB  
✓ renderer: 747.21 kB
```
