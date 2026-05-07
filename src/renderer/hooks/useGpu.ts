import { useState, useEffect, useCallback } from 'react'
import type { GpuProcess, VramInfo } from '@/types'

export function useGpu(pollMs = 3000) {
  const [processes, setProcesses] = useState<GpuProcess[]>([])
  const [vram, setVram] = useState<VramInfo | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const [p, v] = await Promise.all([
        window.sweep.gpu.getProcesses(),
        window.sweep.gpu.getVramInfo()
      ])
      setProcesses(p)
      setVram(v)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const id = setInterval(refresh, pollMs)
    return () => clearInterval(id)
  }, [refresh, pollMs])

  return { processes, vram, loading, refresh }
}
