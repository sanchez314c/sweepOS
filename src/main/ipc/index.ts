import { registerSystemHandlers } from './system.handler'
import { registerCacheHandlers } from './cache.handler'
import { registerAiCacheHandlers } from './ai-cache.handler'
import { registerSystemCacheHandlers } from './system-cache.handler'
import { registerTrashHandlers } from './trash.handler'
import { registerGpuHandlers } from './gpu.handler'
import { registerOllamaHandlers } from './ollama.handler'
import { registerSmartScanHandlers } from './smart-scan.handler'
import { registerSettingsHandlers } from './settings.handler'

export function registerAllHandlers(): void {
  registerSystemHandlers()
  registerCacheHandlers()
  registerAiCacheHandlers()
  registerSystemCacheHandlers()
  registerTrashHandlers()
  registerGpuHandlers()
  registerOllamaHandlers()
  registerSmartScanHandlers()
  registerSettingsHandlers()
}
