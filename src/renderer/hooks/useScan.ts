import { useState, useCallback } from 'react'
import type { ScanResult, CleanResult } from '@/types'

interface UseScanReturn {
  results: ScanResult[]
  cleaning: boolean
  scanning: boolean
  cleaned: CleanResult[]
  scan: () => Promise<void>
  clean: (ids: string[]) => Promise<void>
}

export function useCacheScan(): UseScanReturn {
  const [results, setResults] = useState<ScanResult[]>([])
  const [cleaning, setCleaning] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [cleaned, setCleaned] = useState<CleanResult[]>([])

  const scan = useCallback(async () => {
    setScanning(true)
    setCleaned([])
    try {
      const r = await window.sweep.cache.scan()
      setResults(r)
    } finally {
      setScanning(false)
    }
  }, [])

  const clean = useCallback(async (ids: string[]) => {
    setCleaning(true)
    try {
      const targets = results.filter((r) => ids.includes(r.id)).map((r) => ({ id: r.id, name: r.name, path: r.path }))
      const c = await window.sweep.cache.clean(targets)
      setCleaned(c)
      await scan()
    } finally {
      setCleaning(false)
    }
  }, [results, scan])

  return { results, cleaning, scanning, cleaned, scan, clean }
}

export function useAiCacheScan() {
  const [results, setResults] = useState<ScanResult[]>([])
  const [cleaning, setCleaning] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [cleaned, setCleaned] = useState<CleanResult[]>([])

  const scan = useCallback(async () => {
    setScanning(true)
    setCleaned([])
    try {
      const r = await window.sweep.aiCache.scan()
      setResults(r)
    } finally {
      setScanning(false)
    }
  }, [])

  const clean = useCallback(async (ids: string[]) => {
    setCleaning(true)
    try {
      const c = await window.sweep.aiCache.clean(ids)
      setCleaned(c)
      await scan()
    } finally {
      setCleaning(false)
    }
  }, [scan])

  return { results, cleaning, scanning, cleaned, scan, clean }
}

export function useSystemCacheScan() {
  const [results, setResults] = useState<ScanResult[]>([])
  const [cleaning, setCleaning] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [cleaned, setCleaned] = useState<CleanResult[]>([])

  const scan = useCallback(async () => {
    setScanning(true)
    setCleaned([])
    try {
      const r = await window.sweep.systemCache.scan()
      setResults(r)
    } finally {
      setScanning(false)
    }
  }, [])

  const clean = useCallback(async (ids: string[]) => {
    setCleaning(true)
    try {
      const c = await window.sweep.systemCache.clean(ids)
      setCleaned(c)
      await scan()
    } finally {
      setCleaning(false)
    }
  }, [scan])

  return { results, cleaning, scanning, cleaned, scan, clean }
}
