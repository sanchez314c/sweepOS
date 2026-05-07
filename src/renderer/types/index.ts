export interface DiskInfo {
  total: number
  used: number
  available: number
  mountpoint: string
}

export interface MemInfo {
  total: number
  used: number
  available: number
  buffers: number
  cached: number
}

export interface GpuInfo {
  name: string
  memoryTotal: number
  memoryUsed: number
  memoryFree: number
  temperature: number
  utilization: number
}

export interface GpuProcess {
  pid: number
  name: string
  memoryUsed: number
}

export interface VramInfo {
  total: number
  used: number
  free: number
}

export interface CacheTarget {
  id: string
  name: string
  path: string
}

export interface ScanResult {
  id: string
  name: string
  path: string
  size: number
  tier: 'safe' | 'caution' | 'danger'
}

export interface CleanResult {
  id: string
  name: string
  freedBytes: number
  success: boolean
  error?: string
}

export interface TrashItem {
  name: string
  path: string
  size: number
  deletedAt: string
}

export interface OllamaModel {
  name: string
  size: number
  digest: string
  modifiedAt: string
  details?: {
    family: string
    parameterSize: string
    quantizationLevel: string
  }
}

export interface OllamaRunning {
  name: string
  size: number
  vramSize: number
  expiresAt: string
}

export interface ScanProgress {
  module: string
  status: 'scanning' | 'done' | 'error'
  bytes: number
  label: string
}

export interface SmartScanResult {
  totalReclaimable: number
  modules: {
    module: string
    label: string
    items: ScanResult[]
    totalSize: number
  }[]
}

export interface SweepAPI {
  system: {
    getDiskUsage(): Promise<DiskInfo>
    getMemoryInfo(): Promise<MemInfo>
    getGpuInfo(): Promise<GpuInfo | null>
    getUptime(): Promise<number>
  }
  cache: {
    scan(): Promise<ScanResult[]>
    clean(targets: CacheTarget[]): Promise<CleanResult[]>
  }
  aiCache: {
    scan(): Promise<ScanResult[]>
    clean(targets: string[]): Promise<CleanResult[]>
  }
  systemCache: {
    scan(): Promise<ScanResult[]>
    clean(targets: string[]): Promise<CleanResult[]>
    vacuumJournal(maxSize: string): Promise<CleanResult>
  }
  trash: {
    scan(): Promise<TrashItem[]>
    getSize(): Promise<number>
    empty(items?: string[]): Promise<CleanResult>
  }
  gpu: {
    getProcesses(): Promise<GpuProcess[]>
    getVramInfo(): Promise<VramInfo | null>
    killProcess(pid: number): Promise<boolean>
    dropPageCache(): Promise<boolean>
  }
  ollama: {
    listModels(): Promise<OllamaModel[]>
    getRunning(): Promise<OllamaRunning[]>
    loadModel(name: string, keepAlive: string): Promise<boolean>
    unloadModel(name: string): Promise<boolean>
    deleteModel(name: string): Promise<boolean>
  }
  smartScan: {
    run(): Promise<SmartScanResult>
    onProgress(cb: (p: ScanProgress) => void): () => void
  }
  settings: {
    get<T>(key: string): Promise<T>
    set<T>(key: string, value: T): Promise<void>
  }
}

declare global {
  interface Window {
    sweep: SweepAPI
    electronAPI: {
      windowMinimize(): Promise<void>
      windowMaximize(): Promise<void>
      windowClose(): Promise<void>
      openExternal(url: string): Promise<void>
    }
  }
}
