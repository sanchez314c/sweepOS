import { ipcMain } from 'electron'
import { safeExecFile, commandExists } from '../utils/exec'
import { parseDf, parseMeminfo, parseNvidiaSmiGpu, parseUptime } from '../utils/parser'

export function registerSystemHandlers(): void {
  ipcMain.handle('system:getDiskUsage', async () => {
    const output = await safeExecFile('df', ['-B1', '/'])
    return parseDf(output)
  })

  ipcMain.handle('system:getMemoryInfo', async () => {
    return parseMeminfo()
  })

  ipcMain.handle('system:getGpuInfo', async () => {
    const hasNvidia = await commandExists('nvidia-smi')
    if (!hasNvidia) return null
    try {
      const output = await safeExecFile('nvidia-smi', [
        '--query-gpu=name,memory.total,memory.used,memory.free,temperature.gpu,utilization.gpu',
        '--format=csv,noheader,nounits'
      ])
      return parseNvidiaSmiGpu(output)
    } catch {
      return null
    }
  })

  ipcMain.handle('system:getUptime', async () => {
    return parseUptime()
  })
}
