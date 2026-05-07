import { ipcMain } from 'electron'
import { safeExecFile, safeExec } from '../utils/exec'
import { CACHE_PATHS, pathExists } from '../utils/paths'
import { resolveAndValidate, logDeletion, isDeepEnough } from '../utils/safety'
import { parseDuSize } from '../utils/parser'

const AI_CACHES = [
  { id: 'huggingface', name: 'HuggingFace Hub', path: CACHE_PATHS.huggingface, tier: 'caution' as const },
  { id: 'torch', name: 'PyTorch Hub', path: CACHE_PATHS.torch, tier: 'safe' as const },
  { id: 'electron', name: 'Electron Cache', path: CACHE_PATHS.electron, tier: 'safe' as const }
]

export function registerAiCacheHandlers(): void {
  ipcMain.handle('aiCache:scan', async () => {
    const results = await Promise.all(
      AI_CACHES.map(async (cache) => {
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

  ipcMain.handle('aiCache:clean', async (_, targets: string[]) => {
    if (!Array.isArray(targets)) return []
    const validIds = new Set(AI_CACHES.map((c) => c.id))
    const safeTargets = targets.filter((id) => typeof id === 'string' && validIds.has(id))
    return Promise.all(
      safeTargets.map(async (id) => {
        const cache = AI_CACHES.find((c) => c.id === id)
        if (!cache) return { id, name: id, freedBytes: 0, success: false, error: 'Unknown' }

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
          return { id, name: cache.name, freedBytes: sizeBefore, success: true }
        } catch (err) {
          return { id, name: cache.name, freedBytes: 0, success: false, error: err instanceof Error ? err.message : String(err) }
        }
      })
    )
  })
}
