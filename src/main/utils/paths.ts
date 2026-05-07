import { homedir } from 'os'
import { join } from 'path'
import { access, constants } from 'fs/promises'

const home = homedir()

export const CACHE_PATHS: Record<string, string> = {
  npm: join(home, '.npm'),
  pip: join(home, '.cache', 'pip'),
  conda: join(home, 'miniconda3', 'pkgs'),
  yarn: join(home, '.cache', 'yarn'),
  pnpm: join(home, '.local', 'share', 'pnpm', 'store'),
  bun: join(home, '.bun', 'install', 'cache'),
  cargo: join(home, '.cargo', 'registry', 'cache'),
  huggingface: join(home, '.cache', 'huggingface'),
  torch: join(home, '.cache', 'torch'),
  electron: join(home, '.cache', 'electron'),
  thumbnails: join(home, '.cache', 'thumbnails'),
  fontconfig: join(home, '.cache', 'fontconfig'),
  mesa: join(home, '.cache', 'mesa_shader_cache'),
  chrome: join(home, '.cache', 'google-chrome', 'Default', 'Cache'),
  brave: join(home, '.cache', 'BraveSoftware', 'Brave-Browser', 'Default', 'Cache')
}

export const TRASH_DIR = join(home, '.local', 'share', 'Trash')
export const TRASH_FILES = join(TRASH_DIR, 'files')
export const TRASH_INFO = join(TRASH_DIR, 'info')

export async function pathExists(p: string): Promise<boolean> {
  try {
    await access(p, constants.F_OK)
    return true
  } catch {
    return false
  }
}
