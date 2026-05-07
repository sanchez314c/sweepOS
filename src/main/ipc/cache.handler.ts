import { ipcMain } from 'electron'
import { safeExecFile, safeExec, commandExists } from '../utils/exec'
import { CACHE_PATHS, pathExists } from '../utils/paths'
import { resolveAndValidate, logDeletion, isDeepEnough } from '../utils/safety'
import { parseDuSize } from '../utils/parser'

interface CacheTarget {
  id: string
  name: string
  path: string
}

const DEV_CACHES: CacheTarget[] = [
  { id: 'pip', name: 'pip', path: CACHE_PATHS.pip },
  { id: 'npm', name: 'npm', path: CACHE_PATHS.npm },
  { id: 'conda', name: 'conda', path: CACHE_PATHS.conda },
  { id: 'yarn', name: 'yarn', path: CACHE_PATHS.yarn },
  { id: 'pnpm', name: 'pnpm', path: CACHE_PATHS.pnpm },
  { id: 'bun', name: 'bun', path: CACHE_PATHS.bun },
  { id: 'cargo', name: 'cargo', path: CACHE_PATHS.cargo }
]

async function scanPath(target: CacheTarget): Promise<{ id: string; name: string; path: string; size: number; tier: string } | null> {
  if (!(await pathExists(target.path))) return null
  try {
    const output = await safeExecFile('du', ['-sb', target.path])
    const size = parseDuSize(output)
    if (size === 0) return null
    const tier = target.id === 'cargo' ? 'danger' : 'safe'
    return { id: target.id, name: target.name, path: target.path, size, tier }
  } catch {
    return null
  }
}

async function cleanCache(id: string): Promise<{ id: string; name: string; freedBytes: number; success: boolean; error?: string }> {
  const target = DEV_CACHES.find((c) => c.id === id)
  if (!target) return { id, name: id, freedBytes: 0, success: false, error: 'Unknown cache' }

  let sizeBefore = 0
  try {
    const out = await safeExecFile('du', ['-sb', target.path])
    sizeBefore = parseDuSize(out)
  } catch {}

  try {
    switch (id) {
      case 'pip':
        if (await commandExists('pip')) await safeExec('pip cache purge', { timeout: 30000 })
        break
      case 'npm':
        if (await commandExists('npm')) await safeExec('npm cache clean --force', { timeout: 30000 })
        break
      case 'conda': {
        const condaPath = `${process.env.HOME}/miniconda3/etc/profile.d/conda.sh`
        if (await pathExists(condaPath)) {
          await safeExec(`source "${condaPath}" && conda clean --all -y`, { timeout: 60000 })
        }
        break
      }
      case 'yarn':
        if (await commandExists('yarn')) await safeExec('yarn cache clean', { timeout: 30000 })
        break
      case 'pnpm':
        if (await commandExists('pnpm')) await safeExec('pnpm store prune', { timeout: 30000 })
        break
      case 'bun':
      case 'cargo': {
        const validated = await resolveAndValidate(target.path)
        if (validated && isDeepEnough(validated)) {
          await logDeletion(validated, sizeBefore)
          await safeExec(`find "${validated}" -mindepth 1 -delete`, { timeout: 60000 })
        }
        break
      }
    }

    let sizeAfter = 0
    try {
      const out = await safeExecFile('du', ['-sb', target.path])
      sizeAfter = parseDuSize(out)
    } catch {}

    return { id, name: target.name, freedBytes: Math.max(0, sizeBefore - sizeAfter), success: true }
  } catch (err) {
    return { id, name: target.name, freedBytes: 0, success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export function registerCacheHandlers(): void {
  ipcMain.handle('cache:scan', async () => {
    const results = await Promise.all(DEV_CACHES.map(scanPath))
    return results.filter(Boolean)
  })

  ipcMain.handle('cache:clean', async (_, targets: CacheTarget[]) => {
    if (!Array.isArray(targets)) return []
    const validIds = new Set(DEV_CACHES.map((c) => c.id))
    const ids = targets
      .filter((t) => t && typeof t.id === 'string' && validIds.has(t.id))
      .map((t) => t.id)
    return Promise.all(ids.map(cleanCache))
  })
}
