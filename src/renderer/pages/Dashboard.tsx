import { useSystemInfo } from '@/hooks/useSystemInfo'
import { ProgressRing } from '@/components/shared/ProgressRing'
import { SizeBar } from '@/components/shared/SizeBar'
import { HardDrive, MemoryStick, Cpu, Monitor, Clock, RefreshCw, Zap } from 'lucide-react'

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 2 ? 1 : 0)} ${units[i]}`
}

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (d > 0) return `${d}d ${h}h ${m}m`
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

function percentColor(pct: number): string {
  if (pct < 60) return 'var(--accent-green)'
  if (pct < 85) return 'var(--accent-yellow)'
  return 'var(--error)'
}

export function Dashboard() {
  const { disk, mem, gpu, uptime, loading, refresh } = useSystemInfo(3000)

  const diskPct = disk ? (disk.used / disk.total) * 100 : 0
  const memPct = mem ? (mem.used / mem.total) * 100 : 0
  const gpuMemPct = gpu ? (gpu.memoryUsed / gpu.memoryTotal) * 100 : 0

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">System overview and quick actions</p>
        </div>
        <button className="btn btn-ghost" onClick={refresh} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'spinner' : ''} />
          Refresh
        </button>
      </div>

      {loading && !disk ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="stat-card shimmer-loading" style={{ height: '180px' }} />
          ))}
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '16px' }}>
            {/* Disk */}
            <div className="stat-card teal">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <HardDrive size={16} color="var(--accent-teal)" />
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Disk</span>
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-heading)' }}>
                    {disk ? `${diskPct.toFixed(1)}%` : '--'}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {disk ? `${formatBytes(disk.used)} / ${formatBytes(disk.total)}` : '--'}
                  </div>
                </div>
                {disk && (
                  <ProgressRing
                    value={disk.used}
                    max={disk.total}
                    size={64}
                    strokeWidth={5}
                    color={percentColor(diskPct)}
                  />
                )}
              </div>
              {disk && <SizeBar value={disk.used} max={disk.total} color={percentColor(diskPct)} />}
            </div>

            {/* RAM */}
            <div className="stat-card blue">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <MemoryStick size={16} color="var(--accent-blue)" />
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Memory</span>
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-heading)' }}>
                    {mem ? `${memPct.toFixed(1)}%` : '--'}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {mem ? `${formatBytes(mem.used)} / ${formatBytes(mem.total)}` : '--'}
                  </div>
                </div>
                {mem && (
                  <ProgressRing
                    value={mem.used}
                    max={mem.total}
                    size={64}
                    strokeWidth={5}
                    color={percentColor(memPct)}
                  />
                )}
              </div>
              {mem && <SizeBar value={mem.used} max={mem.total} color={percentColor(memPct)} />}
            </div>

            {/* GPU */}
            <div className="stat-card green">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <Monitor size={16} color="var(--accent-green)" />
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>VRAM</span>
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-heading)' }}>
                    {gpu ? `${gpuMemPct.toFixed(1)}%` : 'N/A'}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {gpu ? `${formatBytes(gpu.memoryUsed * 1024 * 1024)} / ${formatBytes(gpu.memoryTotal * 1024 * 1024)}` : 'No NVIDIA GPU'}
                  </div>
                </div>
                {gpu && (
                  <ProgressRing
                    value={gpu.memoryUsed}
                    max={gpu.memoryTotal}
                    size={64}
                    strokeWidth={5}
                    color={percentColor(gpuMemPct)}
                  />
                )}
              </div>
              {gpu && <SizeBar value={gpu.memoryUsed} max={gpu.memoryTotal} color={percentColor(gpuMemPct)} />}
            </div>
          </div>

          {/* Bottom row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            {/* Uptime */}
            <div className="stat-card yellow">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Clock size={16} color="var(--accent-yellow)" />
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Uptime</span>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-heading)' }}>
                {formatUptime(uptime)}
              </div>
            </div>

            {/* GPU Temp */}
            {gpu && (
              <div className="stat-card teal">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Cpu size={16} color="var(--accent-teal)" />
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>GPU Temp</span>
                </div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-heading)' }}>
                  {gpu.temperature}°C
                </div>
              </div>
            )}

            {/* GPU Util */}
            {gpu && (
              <div className="stat-card blue">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Zap size={16} color="var(--accent-blue)" />
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>GPU Load</span>
                </div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-heading)' }}>
                  {gpu.utilization}%
                </div>
                <SizeBar value={gpu.utilization} max={100} color={percentColor(gpu.utilization)} height={4} />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
