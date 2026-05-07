import { ipcMain, BrowserWindow } from 'electron'
import { safeExecFile, safeExec } from '../utils/exec'
import { CACHE_PATHS, TRASH_FILES, pathExists } from '../utils/paths'
import { parseDuSize, parseJournalSize } from '../utils/parser'

interface ScanItem {
  id: string
  name: string
  path: string
  size: number
  tier: 'safe' | 'caution' | 'danger'
}

function sendProgress(module: string, status: string, bytes: number, label: string) {
  for (const w of BrowserWindow.getAllWindows()) {
    w.webContents.send('smartScan:progress', { module, status, bytes, label })
  }
}

async function scanDir(id: string, name: string, path: string, tier: ScanItem['tier']): Promise<ScanItem | null> {
  if (!(await pathExists(path))) return null
  try {
    const output = await safeExecFile('du', ['-sb', path])
    const size = parseDuSize(output)
    if (size === 0) return null
    return { id, name, path, size, tier }
  } catch {
    return null
  }
}

async function scanDevCaches(): Promise<ScanItem[]> {
  const targets = [
    { id: 'pip', name: 'pip', path: CACHE_PATHS.pip, tier: 'safe' as const },
    { id: 'npm', name: 'npm', path: CACHE_PATHS.npm, tier: 'safe' as const },
    { id: 'conda', name: 'conda', path: CACHE_PATHS.conda, tier: 'safe' as const },
    { id: 'yarn', name: 'yarn', path: CACHE_PATHS.yarn, tier: 'safe' as const },
    { id: 'pnpm', name: 'pnpm', path: CACHE_PATHS.pnpm, tier: 'safe' as const },
    { id: 'bun', name: 'bun', path: CACHE_PATHS.bun, tier: 'safe' as const },
    { id: 'cargo', name: 'cargo', path: CACHE_PATHS.cargo, tier: 'danger' as const }
  ]
  const results = await Promise.all(targets.map((t) => scanDir(t.id, t.name, t.path, t.tier)))
  return results.filter(Boolean) as ScanItem[]
}

async function scanAiCaches(): Promise<ScanItem[]> {
  const targets = [
    { id: 'huggingface', name: 'HuggingFace Hub', path: CACHE_PATHS.huggingface, tier: 'caution' as const },
    { id: 'torch', name: 'PyTorch Hub', path: CACHE_PATHS.torch, tier: 'safe' as const },
    { id: 'electron', name: 'Electron Cache', path: CACHE_PATHS.electron, tier: 'safe' as const }
  ]
  const results = await Promise.all(targets.map((t) => scanDir(t.id, t.name, t.path, t.tier)))
  return results.filter(Boolean) as ScanItem[]
}

async function scanSystemCaches(): Promise<ScanItem[]> {
  const targets = [
    { id: 'thumbnails', name: 'Thumbnails', path: CACHE_PATHS.thumbnails, tier: 'safe' as const },
    { id: 'fontconfig', name: 'Font Cache', path: CACHE_PATHS.fontconfig, tier: 'safe' as const },
    { id: 'mesa', name: 'Mesa Shaders', path: CACHE_PATHS.mesa, tier: 'safe' as const },
    { id: 'chrome', name: 'Chrome Cache', path: CACHE_PATHS.chrome, tier: 'safe' as const },
    { id: 'brave', name: 'Brave Cache', path: CACHE_PATHS.brave, tier: 'safe' as const }
  ]
  const results = await Promise.all(targets.map((t) => scanDir(t.id, t.name, t.path, t.tier)))

  try {
    const output = await safeExec('journalctl --disk-usage 2>&1')
    const size = parseJournalSize(output)
    if (size > 0) {
      results.push({ id: 'journal', name: 'Journal Logs', path: 'journald', size, tier: 'caution' })
    }
  } catch {}

  return results.filter(Boolean) as ScanItem[]
}

async function scanTrash(): Promise<ScanItem[]> {
  if (!(await pathExists(TRASH_FILES))) return []
  try {
    const output = await safeExecFile('du', ['-sb', TRASH_FILES])
    const size = parseDuSize(output)
    if (size === 0) return []
    return [{ id: 'trash', name: 'Desktop Trash', path: TRASH_FILES, size, tier: 'caution' }]
  } catch {
    return []
  }
}

export function registerSmartScanHandlers(): void {
  ipcMain.handle('smartScan:run', async () => {
    const scanners = [
      { key: 'cache', label: 'Dev Caches', fn: scanDevCaches },
      { key: 'aiCache', label: 'AI Caches', fn: scanAiCaches },
      { key: 'systemCache', label: 'System', fn: scanSystemCaches },
      { key: 'trash', label: 'Trash', fn: scanTrash }
    ]

    const results = await Promise.allSettled(
      scanners.map(async (s) => {
        sendProgress(s.key, 'scanning', 0, s.label)
        try {
          const items = await s.fn()
          const totalSize = items.reduce((sum, i) => sum + i.size, 0)
          sendProgress(s.key, 'done', totalSize, s.label)
          return { module: s.key, label: s.label, items, totalSize }
        } catch {
          sendProgress(s.key, 'error', 0, s.label)
          return { module: s.key, label: s.label, items: [] as ScanItem[], totalSize: 0 }
        }
      })
    )

    const modules = results.map((r) =>
      r.status === 'fulfilled' ? r.value : { module: 'unknown', label: 'Unknown', items: [], totalSize: 0 }
    )

    return {
      totalReclaimable: modules.reduce((sum, m) => sum + m.totalSize, 0),
      modules
    }
  })
}
