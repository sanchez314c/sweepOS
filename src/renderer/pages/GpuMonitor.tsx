import { useState } from 'react'
import { useGpu } from '@/hooks/useGpu'
import { GlassPanel } from '@/components/layout/GlassPanel'
import { ProgressRing } from '@/components/shared/ProgressRing'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { SizeBar } from '@/components/shared/SizeBar'
import { Monitor, Skull, Droplets, RefreshCw, Loader } from 'lucide-react'

function formatMB(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`
  return `${mb} MB`
}

export function GpuMonitor() {
  const { processes, vram, loading, refresh } = useGpu()
  const [killing, setKilling] = useState<number | null>(null)
  const [dropping, setDropping] = useState(false)
  const [confirmKill, setConfirmKill] = useState<number | null>(null)
  const [confirmDrop, setConfirmDrop] = useState(false)

  const killProc = async (pid: number) => {
    setKilling(pid)
    try {
      await window.sweep.gpu.killProcess(pid)
      await refresh()
    } finally {
      setKilling(null)
      setConfirmKill(null)
    }
  }

  const dropCache = async () => {
    setDropping(true)
    try {
      await window.sweep.gpu.dropPageCache()
      await refresh()
    } finally {
      setDropping(false)
      setConfirmDrop(false)
    }
  }

  const vramPct = vram ? (vram.used / vram.total) * 100 : 0

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">GPU Monitor</h1>
          <p className="page-subtitle">NVIDIA VRAM usage and process management</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-ghost" onClick={refresh}>
            <RefreshCw size={14} />
            Refresh
          </button>
          <button className="btn btn-danger" onClick={() => setConfirmDrop(true)} disabled={dropping}>
            {dropping ? <Loader size={14} className="spinner" /> : <Droplets size={14} />}
            Drop Page Cache
          </button>
        </div>
      </div>

      {!vram ? (
        <GlassPanel>
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            {loading ? 'Loading...' : 'No NVIDIA GPU detected. nvidia-smi not found.'}
          </div>
        </GlassPanel>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div className="stat-card green">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <ProgressRing
                  value={vram.used}
                  max={vram.total}
                  size={80}
                  strokeWidth={6}
                  color={vramPct > 85 ? 'var(--error)' : vramPct > 60 ? 'var(--accent-yellow)' : 'var(--accent-green)'}
                />
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>VRAM Usage</div>
                  <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-heading)' }}>{vramPct.toFixed(1)}%</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{formatMB(vram.used)} / {formatMB(vram.total)}</div>
                </div>
              </div>
            </div>
            <div className="stat-card cyan">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Monitor size={16} color="var(--accent-cyan)" />
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Free VRAM</span>
              </div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-heading)' }}>{formatMB(vram.free)}</div>
              <SizeBar value={vram.free} max={vram.total} color="var(--accent-cyan)" />
            </div>
          </div>

          <GlassPanel title="GPU Processes" subtitle={`${processes.length} processes using VRAM`} noPadding>
            {processes.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                No GPU processes running
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>PID</th>
                    <th>Process</th>
                    <th>VRAM</th>
                    <th style={{ width: '80px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {processes.map((p) => (
                    <tr key={p.pid}>
                      <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{p.pid}</td>
                      <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</td>
                      <td style={{ fontWeight: 600 }}>{formatMB(p.memoryUsed)}</td>
                      <td>
                        <button
                          className="btn btn-danger"
                          style={{ padding: '4px 10px', fontSize: '11px' }}
                          onClick={() => setConfirmKill(p.pid)}
                          disabled={killing === p.pid}
                        >
                          {killing === p.pid ? <Loader size={12} className="spinner" /> : <Skull size={12} />}
                          Kill
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </GlassPanel>
        </>
      )}

      <ConfirmDialog
        open={confirmKill !== null}
        title="Kill GPU Process"
        message={`Kill process ${confirmKill} (SIGKILL). This will forcefully terminate it.`}
        tier="danger"
        onConfirm={() => confirmKill && killProc(confirmKill)}
        onCancel={() => setConfirmKill(null)}
      />
      <ConfirmDialog
        open={confirmDrop}
        title="Drop Page Cache"
        message="This writes to /proc/sys/vm/drop_caches. Requires admin auth. Frees RAM but may cause brief I/O stalls."
        tier="danger"
        onConfirm={dropCache}
        onCancel={() => setConfirmDrop(false)}
      />
    </div>
  )
}
