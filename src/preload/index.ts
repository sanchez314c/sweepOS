import { contextBridge, ipcRenderer } from 'electron'

function invoke<T>(channel: string, ...args: unknown[]): Promise<T> {
  return ipcRenderer.invoke(channel, ...args)
}

const api = {
  system: {
    getDiskUsage: () => invoke('system:getDiskUsage'),
    getMemoryInfo: () => invoke('system:getMemoryInfo'),
    getGpuInfo: () => invoke('system:getGpuInfo'),
    getUptime: () => invoke('system:getUptime')
  },
  cache: {
    scan: () => invoke('cache:scan'),
    clean: (targets: unknown[]) => invoke('cache:clean', targets)
  },
  aiCache: {
    scan: () => invoke('aiCache:scan'),
    clean: (targets: string[]) => invoke('aiCache:clean', targets)
  },
  systemCache: {
    scan: () => invoke('systemCache:scan'),
    clean: (targets: string[]) => invoke('systemCache:clean', targets),
    vacuumJournal: (maxSize: string) => invoke('systemCache:vacuumJournal', maxSize)
  },
  trash: {
    scan: () => invoke('trash:scan'),
    getSize: () => invoke('trash:getSize'),
    empty: (items?: string[]) => invoke('trash:empty', items)
  },
  gpu: {
    getProcesses: () => invoke('gpu:getProcesses'),
    getVramInfo: () => invoke('gpu:getVramInfo'),
    killProcess: (pid: number) => invoke('gpu:killProcess', pid),
    dropPageCache: () => invoke('gpu:dropPageCache')
  },
  ollama: {
    listModels: () => invoke('ollama:listModels'),
    getRunning: () => invoke('ollama:getRunning'),
    loadModel: (name: string, keepAlive: string) => invoke('ollama:loadModel', name, keepAlive),
    unloadModel: (name: string) => invoke('ollama:unloadModel', name),
    deleteModel: (name: string) => invoke('ollama:deleteModel', name)
  },
  smartScan: {
    run: () => invoke('smartScan:run'),
    onProgress: (cb: (p: unknown) => void) => {
      const handler = (_: unknown, p: unknown) => cb(p)
      ipcRenderer.on('smartScan:progress', handler)
      return () => ipcRenderer.removeListener('smartScan:progress', handler)
    }
  },
  settings: {
    get: (key: string) => invoke('settings:get', key),
    set: (key: string, value: unknown) => invoke('settings:set', key, value)
  }
}

contextBridge.exposeInMainWorld('sweep', api)
contextBridge.exposeInMainWorld('electronAPI', {
  windowMinimize: () => ipcRenderer.invoke('window-minimize'),
  windowMaximize: () => ipcRenderer.invoke('window-maximize'),
  windowClose: () => ipcRenderer.invoke('window-close'),
  openExternal: (url: string) => ipcRenderer.invoke('open-external', url)
})
