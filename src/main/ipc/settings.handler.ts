import { ipcMain } from 'electron'
import Store from 'electron-store'

const store = new Store({
  name: 'sweepOS-settings',
  defaults: {
    general: {
      startMinimized: false,
      showTrayIcon: true,
      sidebarCollapsed: false
    },
    scan: {
      enabledModules: ['cache', 'aiCache', 'systemCache', 'trash'],
      autoCleanSafe: false
    },
    cleaning: {
      journalMaxSize: '200M'
    },
    history: {
      scans: [],
      totalReclaimed: 0
    }
  }
})

// Allowlist of dot-path keys the renderer is permitted to read or write.
// Prevents the renderer from accessing/modifying arbitrary store paths.
const READABLE_KEYS = new Set([
  'general.startMinimized',
  'general.showTrayIcon',
  'general.sidebarCollapsed',
  'scan.enabledModules',
  'scan.autoCleanSafe',
  'cleaning.journalMaxSize',
  'history.scans',
  'history.totalReclaimed'
])

const WRITABLE_KEYS = new Set([
  'general.startMinimized',
  'general.showTrayIcon',
  'general.sidebarCollapsed',
  'scan.enabledModules',
  'scan.autoCleanSafe',
  'cleaning.journalMaxSize'
])

// Value validators for writable keys — prevent type-confusion attacks
function validateSettingValue(key: string, value: unknown): boolean {
  switch (key) {
    case 'general.startMinimized':
    case 'general.showTrayIcon':
    case 'general.sidebarCollapsed':
    case 'scan.autoCleanSafe':
      return typeof value === 'boolean'
    case 'cleaning.journalMaxSize':
      return typeof value === 'string' && ['100M', '200M', '500M', '1G'].includes(value)
    case 'scan.enabledModules':
      return (
        Array.isArray(value) &&
        (value as unknown[]).every(
          (m) => typeof m === 'string' && ['cache', 'aiCache', 'systemCache', 'trash'].includes(m)
        )
      )
    default:
      return false
  }
}

export function registerSettingsHandlers(): void {
  ipcMain.handle('settings:get', (_, key: string) => {
    if (!READABLE_KEYS.has(key)) {
      console.error(`[settings:get] Blocked unauthorized key read: ${key}`)
      return undefined
    }
    return store.get(key)
  })

  ipcMain.handle('settings:set', (_, key: string, value: unknown) => {
    if (!WRITABLE_KEYS.has(key)) {
      console.error(`[settings:set] Blocked unauthorized key write: ${key}`)
      return
    }
    if (!validateSettingValue(key, value)) {
      console.error(`[settings:set] Blocked invalid value for key ${key}:`, value)
      return
    }
    store.set(key, value)
  })
}
