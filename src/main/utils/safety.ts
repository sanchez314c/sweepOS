import { homedir } from 'os'
import { resolve, relative, join, normalize } from 'path'
import { readlink, stat, lstat, appendFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'

const home = homedir()

const ALLOWED_PREFIXES = [
  join(home, '.cache'),
  join(home, '.local', 'share', 'Trash'),
  join(home, '.npm'),
  join(home, '.bun', 'install', 'cache'),
  join(home, '.cargo', 'registry', 'cache'),
  join(home, 'miniconda3', 'pkgs'),
  join(home, '.local', 'share', 'pnpm')
]

const HISTORY_DIR = join(home, '.config', 'sweepOS')
const HISTORY_FILE = join(HISTORY_DIR, 'clean-history.json')

export function isPathAllowed(targetPath: string): boolean {
  const normalized = normalize(resolve(targetPath))

  if (normalized.includes('..')) return false

  const rel = relative(home, normalized)
  if (rel.startsWith('..')) return false

  return ALLOWED_PREFIXES.some((prefix) => normalized.startsWith(prefix))
}

export async function resolveAndValidate(targetPath: string): Promise<string | null> {
  const normalized = normalize(resolve(targetPath))

  if (!isPathAllowed(normalized)) return null

  try {
    // Use lstat (not stat) so isSymbolicLink() works — stat follows links and always returns false for it
    const s = await lstat(normalized)
    if (s.isSymbolicLink()) {
      const rawLink = await readlink(normalized)
      // Resolve relative symlinks against the symlink's own directory
      const resolvedReal = normalize(resolve(normalized, '..', rawLink))
      if (!isPathAllowed(resolvedReal)) return null
      return resolvedReal
    }
    return normalized
  } catch {
    // Path doesn't exist yet (e.g. empty cache dir); still return normalized if allowlisted
    return normalized
  }
}

export function isDeepEnough(targetPath: string): boolean {
  const rel = relative(home, normalize(resolve(targetPath)))
  const depth = rel.split('/').filter(Boolean).length
  return depth >= 2
}

export async function logDeletion(targetPath: string, sizeBytes: number): Promise<void> {
  if (!existsSync(HISTORY_DIR)) {
    await mkdir(HISTORY_DIR, { recursive: true })
  }

  const entry = {
    path: targetPath,
    size: sizeBytes,
    timestamp: new Date().toISOString()
  }

  const line = JSON.stringify(entry) + '\n'
  await appendFile(HISTORY_FILE, line)
}
