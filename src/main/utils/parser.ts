import { readFile } from 'fs/promises'

interface ParsedDisk {
  total: number
  used: number
  available: number
  mountpoint: string
}

export function parseDf(output: string): ParsedDisk {
  const lines = output.split('\n').filter(Boolean)
  const parts = lines[lines.length - 1].split(/\s+/)
  return {
    total: parseInt(parts[1], 10),
    used: parseInt(parts[2], 10),
    available: parseInt(parts[3], 10),
    mountpoint: parts[5] || '/'
  }
}

interface ParsedMem {
  total: number
  used: number
  available: number
  buffers: number
  cached: number
}

export async function parseMeminfo(): Promise<ParsedMem> {
  const raw = await readFile('/proc/meminfo', 'utf-8')
  const get = (key: string): number => {
    const match = raw.match(new RegExp(`^${key}:\\s+(\\d+)`, 'm'))
    return match ? parseInt(match[1], 10) * 1024 : 0
  }
  const total = get('MemTotal')
  const available = get('MemAvailable')
  const buffers = get('Buffers')
  const cached = get('Cached')
  return {
    total,
    used: total - available,
    available,
    buffers,
    cached
  }
}

interface ParsedGpu {
  name: string
  memoryTotal: number
  memoryUsed: number
  memoryFree: number
  temperature: number
  utilization: number
}

export function parseNvidiaSmiGpu(output: string): ParsedGpu {
  const parts = output.split(',').map((s) => s.trim())
  return {
    name: parts[0],
    memoryTotal: parseInt(parts[1], 10),
    memoryUsed: parseInt(parts[2], 10),
    memoryFree: parseInt(parts[3], 10),
    temperature: parseInt(parts[4], 10),
    utilization: parseInt(parts[5], 10)
  }
}

interface ParsedGpuProcess {
  pid: number
  name: string
  memoryUsed: number
}

export function parseNvidiaSmiProcesses(output: string): ParsedGpuProcess[] {
  if (!output || output.includes('no running') || output.trim() === '') return []
  return output
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(',').map((s) => s.trim())
      return {
        pid: parseInt(parts[0], 10),
        name: parts[1],
        memoryUsed: parseInt(parts[2], 10)
      }
    })
    .filter((p) => !isNaN(p.pid))
}

export async function parseUptime(): Promise<number> {
  const raw = await readFile('/proc/uptime', 'utf-8')
  return parseFloat(raw.split(' ')[0])
}

export function parseDuSize(output: string): number {
  const match = output.match(/^(\d+)/)
  return match ? parseInt(match[1], 10) : 0
}

export function parseJournalSize(output: string): number {
  const match = output.match(/([\d.]+)\s*([KMGT])/i)
  if (!match) return 0
  const val = parseFloat(match[1])
  const unit = match[2].toUpperCase()
  const multipliers: Record<string, number> = { K: 1024, M: 1024 ** 2, G: 1024 ** 3, T: 1024 ** 4 }
  return Math.round(val * (multipliers[unit] || 1))
}
