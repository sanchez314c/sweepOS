import { ipcMain } from 'electron'
import { safeExecFile, commandExists } from '../utils/exec'
import { parseNvidiaSmiGpu, parseNvidiaSmiProcesses } from '../utils/parser'

export function registerGpuHandlers(): void {
  ipcMain.handle('gpu:getProcesses', async () => {
    if (!(await commandExists('nvidia-smi'))) return []
    try {
      const output = await safeExecFile('nvidia-smi', [
        '--query-compute-apps=pid,process_name,used_gpu_memory',
        '--format=csv,noheader,nounits'
      ])
      return parseNvidiaSmiProcesses(output)
    } catch {
      return []
    }
  })

  ipcMain.handle('gpu:getVramInfo', async () => {
    if (!(await commandExists('nvidia-smi'))) return null
    try {
      const output = await safeExecFile('nvidia-smi', [
        '--query-gpu=name,memory.total,memory.used,memory.free,temperature.gpu,utilization.gpu',
        '--format=csv,noheader,nounits'
      ])
      const gpu = parseNvidiaSmiGpu(output)
      return { total: gpu.memoryTotal, used: gpu.memoryUsed, free: gpu.memoryFree }
    } catch {
      return null
    }
  })

  ipcMain.handle('gpu:killProcess', async (_, pid: number) => {
    // Validate pid is a safe positive integer before passing to kill
    if (typeof pid !== 'number' || !Number.isInteger(pid) || pid <= 0 || pid > 4194304) {
      console.error(`[gpu:killProcess] Invalid pid: ${pid}`)
      return false
    }
    try {
      await safeExecFile('kill', ['-9', String(pid)])
      return true
    } catch {
      return false
    }
  })

  ipcMain.handle('gpu:dropPageCache', async () => {
    try {
      // Use safeExecFile to avoid double shell wrapping; arguments are fully static (no user input)
      await safeExecFile('pkexec', ['sh', '-c', 'echo 3 > /proc/sys/vm/drop_caches'], { timeout: 10000 })
      return true
    } catch {
      return false
    }
  })
}
