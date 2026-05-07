import { ipcMain } from 'electron'
import { readdir, stat, readFile } from 'fs/promises'
import { join, basename, normalize, resolve } from 'path'
import { TRASH_FILES, TRASH_INFO, pathExists } from '../utils/paths'
import { safeExec, safeExecFile } from '../utils/exec'
import { logDeletion } from '../utils/safety'
import { parseDuSize } from '../utils/parser'

/** Validates that an item name from the renderer is a plain filename with no path components.
 *  Returns null if the name is unsafe (path traversal, absolute path, empty). */
function validateTrashItemName(name: string): string | null {
  if (!name || typeof name !== 'string') return null
  // basename strips any directory components; if it differs, the name had path separators
  const safe = basename(name)
  if (safe !== name) return null
  // Reject names with null bytes or dot-only entries
  if (safe.includes('\0') || safe === '.' || safe === '..') return null
  // Verify the resulting path stays inside TRASH_FILES
  const resolved = normalize(resolve(join(TRASH_FILES, safe)))
  if (!resolved.startsWith(TRASH_FILES + '/') && resolved !== TRASH_FILES) return null
  return safe
}

async function getDirSize(dirPath: string): Promise<number> {
  try {
    const output = await safeExecFile('du', ['-sb', dirPath])
    return parseDuSize(output)
  } catch {
    return 0
  }
}

export function registerTrashHandlers(): void {
  ipcMain.handle('trash:scan', async () => {
    if (!(await pathExists(TRASH_FILES))) return []

    try {
      const files = await readdir(TRASH_FILES)
      const items = await Promise.all(
        files.map(async (name) => {
          const filePath = join(TRASH_FILES, name)
          try {
            const s = await stat(filePath)
            let size = s.size
            if (s.isDirectory()) {
              size = await getDirSize(filePath)
            }

            let deletedAt = s.mtime.toISOString()
            const infoPath = join(TRASH_INFO, name + '.trashinfo')
            if (await pathExists(infoPath)) {
              const info = await readFile(infoPath, 'utf-8')
              const match = info.match(/DeletionDate=(.+)/)
              if (match) deletedAt = match[1]
            }

            return { name, path: filePath, size, deletedAt }
          } catch {
            return null
          }
        })
      )
      return items.filter(Boolean)
    } catch {
      return []
    }
  })

  ipcMain.handle('trash:getSize', async () => {
    if (!(await pathExists(TRASH_FILES))) return 0
    return getDirSize(TRASH_FILES)
  })

  ipcMain.handle('trash:empty', async (_, items?: string[]) => {
    // Ensure items is an array when provided
    const safeItems = Array.isArray(items) ? items : undefined
    try {
      if (safeItems && safeItems.length > 0) {
        for (const rawItem of safeItems) {
          // Validate each item name to prevent path traversal
          const item = validateTrashItemName(rawItem)
          if (!item) {
            console.error(`[trash:empty] Rejected unsafe item name: ${rawItem}`)
            continue
          }

          const filePath = join(TRASH_FILES, item)
          const infoPath = join(TRASH_INFO, item + '.trashinfo')

          // Use safeExecFile for rm to avoid shell injection; -rf is safe here since filePath is validated
          let fileSize = 0
          try {
            const s = await stat(filePath)
            fileSize = s.isDirectory() ? await getDirSize(filePath) : s.size
          } catch {}
          await logDeletion(filePath, fileSize)

          await safeExecFile('rm', ['-rf', filePath])
          try { await safeExecFile('rm', ['-f', infoPath]) } catch {}
        }
      } else {
        const totalSize = await getDirSize(TRASH_FILES)
        await logDeletion(TRASH_FILES, totalSize)
        await safeExecFile('find', [TRASH_FILES, '-mindepth', '1', '-delete'])
        await safeExecFile('find', [TRASH_INFO, '-mindepth', '1', '-delete'])
      }
      return { id: 'trash', name: 'Trash', freedBytes: 0, success: true }
    } catch (err) {
      return { id: 'trash', name: 'Trash', freedBytes: 0, success: false, error: err instanceof Error ? err.message : String(err) }
    }
  })
}
