import { ipcMain } from 'electron'
import { safeExecFile, safeExec } from '../utils/exec'
// safeExecFile is used for pkexec/vacuum to prevent shell injection via argument interpolation
import { CACHE_PATHS, pathExists } from '../utils/paths'
import { resolveAndValidate, logDeletion, isDeepEnough } from '../utils/safety'
import { parseDuSize, parseJournalSize } from '../utils/parser'

const SYS_CACHES = [
  { id: 'thumbnails', name: 'Thumbnails', path: CACHE_PATHS.thumbnails, tier: 'safe' as const },
  { id: 'fontconfig', name: 'Font Cache', path: CACHE_PATHS.fontconfig, tier: 'safe' as const },
  { id: 'mesa', name: 'Mesa Shaders', path: CACHE_PATHS.mesa, tier: 'safe' as const },
  { id: 'chrome', name: 'Chrome Cache', path: CACHE_PATHS.chrome, tier: 'safe' as const },
  { id: 'brave', name: 'Brave Cache', path: CACHE_PATHS.brave, tier: 'safe' as const },
  { id: 'journal', name: 'Journal Logs', path: '', tier: 'caution' as const }
]

export function registerSystemCacheHandlers(): void {
  ipcMain.handle('systemCache:scan', async () => {
    const results = await Promise.all(
      SYS_CACHES.map(async (cache) => {
        if (cache.id === 'journal') {
          try {
            const output = await safeExec('journalctl --disk-usage 2>&1')
            const size = parseJournalSize(output)
            return { id: cache.id, name: cache.name, path: 'journald', size, tier: cache.tier }
          } catch {
            return null
          }
        }

        if (!(await pathExists(cache.path))) return null
        try {
          const output = await safeExecFile('du', ['-sb', cache.path])
          const size = parseDuSize(output)
          if (size === 0) return null
          return { id: cache.id, name: cache.name, path: cache.path, size, tier: cache.tier }
        } catch {
          return null
        }
      })
    )
    return results.filter(Boolean)
  })

  ipcMain.handle('systemCache:clean', async (_, targets: string[]) => {
    if (!Array.isArray(targets)) return []
    const validIds = new Set(SYS_CACHES.map((c) => c.id))
    const safeTargets = targets.filter((id) => typeof id === 'string' && validIds.has(id))
    return Promise.all(
      safeTargets.map(async (id) => {
        const cache = SYS_CACHES.find((c) => c.id === id)
        if (!cache) return { id, name: id, freedBytes: 0, success: false, error: 'Unknown' }

        if (id === 'journal') {
          return { id, name: cache.name, freedBytes: 0, success: false, error: 'Use vacuumJournal' }
        }

        let sizeBefore = 0
        try {
          const out = await safeExecFile('du', ['-sb', cache.path])
          sizeBefore = parseDuSize(out)
        } catch {}

        const validated = await resolveAndValidate(cache.path)
        if (!validated || !isDeepEnough(validated)) {
          return { id, name: cache.name, freedBytes: 0, success: false, error: 'Path validation failed' }
        }

        try {
          await logDeletion(validated, sizeBefore)
          await safeExec(`find "${validated}" -mindepth 1 -delete`, { timeout: 60000 })

          if (id === 'fontconfig') {
            try { await safeExec('fc-cache -fv', { timeout: 30000 }) } catch {}
          }

          return { id, name: cache.name, freedBytes: sizeBefore, success: true }
        } catch (err) {
          return { id, name: cache.name, freedBytes: 0, success: false, error: err instanceof Error ? err.message : String(err) }
        }
      })
    )
  })

  ipcMain.handle('systemCache:vacuumJournal', async (_, maxSize: string) => {
    // Allowlist validation — prevent command injection via maxSize interpolation
    const ALLOWED_VACUUM_SIZES = ['100M', '200M', '500M', '1G']
    if (!ALLOWED_VACUUM_SIZES.includes(maxSize)) {
      return { id: 'journal', name: 'Journal Logs', freedBytes: 0, success: false, error: `Invalid vacuum size: ${maxSize}` }
    }

    try {
      let sizeBefore = 0
      try {
        const out = await safeExec('journalctl --disk-usage 2>&1')
        sizeBefore = parseJournalSize(out)
      } catch {}

      await safeExecFile('pkexec', ['journalctl', `--vacuum-size=${maxSize}`], { timeout: 30000 })

      let sizeAfter = 0
      try {
        const out = await safeExec('journalctl --disk-usage 2>&1')
        sizeAfter = parseJournalSize(out)
      } catch {}

      return { id: 'journal', name: 'Journal Logs', freedBytes: Math.max(0, sizeBefore - sizeAfter), success: true }
    } catch (err) {
      return { id: 'journal', name: 'Journal Logs', freedBytes: 0, success: false, error: err instanceof Error ? err.message : String(err) }
    }
  })
}
