import { useState, useEffect, useCallback } from 'react'
import type { DiskInfo, MemInfo, GpuInfo } from '@/types'

interface SystemInfo {
  disk: DiskInfo | null
  mem: MemInfo | null
  gpu: GpuInfo | null
  uptime: number
  loading: boolean
  refresh: () => void
}

export function useSystemInfo(pollMs = 5000): SystemInfo {
  const [disk, setDisk] = useState<DiskInfo | null>(null)
  const [mem, setMem] = useState<MemInfo | null>(null)
  const [gpu, setGpu] = useState<GpuInfo | null>(null)
  const [uptime, setUptime] = useState(0)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const [d, m, g, u] = await Promise.all([
        window.sweep.system.getDiskUsage(),
        window.sweep.system.getMemoryInfo(),
        window.sweep.system.getGpuInfo(),
        window.sweep.system.getUptime()
      ])
      setDisk(d)
      setMem(m)
      setGpu(g)
      setUptime(u)
    } catch (err) {
      console.error('System info poll failed:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const id = setInterval(refresh, pollMs)
    return () => clearInterval(id)
  }, [refresh, pollMs])

  return { disk, mem, gpu, uptime, loading, refresh }
}
