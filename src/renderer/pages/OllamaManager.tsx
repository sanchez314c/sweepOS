import { useEffect, useState, useCallback } from 'react'
import { GlassPanel } from '@/components/layout/GlassPanel'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { SizeBar } from '@/components/shared/SizeBar'
import { Bot, Play, Square, Trash2, RefreshCw, Loader, Cpu } from 'lucide-react'
import type { OllamaModel, OllamaRunning } from '@/types'

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 2 ? 1 : 0)} ${units[i]}`
}

export function OllamaManager() {
  const [models, setModels] = useState<OllamaModel[]>([])
  const [running, setRunning] = useState<OllamaRunning[]>([])
  const [loading, setLoading] = useState(true)
  const [actionModel, setActionModel] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [m, r] = await Promise.all([
        window.sweep.ollama.listModels(),
        window.sweep.ollama.getRunning()
      ])
      setModels(m)
      setRunning(r)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const isRunning = (name: string) => running.some((r) => r.name === name)

  const loadModel = async (name: string) => {
    setActionModel(name)
    try {
      await window.sweep.ollama.loadModel(name, '24h')
      await refresh()
    } finally {
      setActionModel(null)
    }
  }

  const unloadModel = async (name: string) => {
    setActionModel(name)
    try {
      await window.sweep.ollama.unloadModel(name)
      await refresh()
    } finally {
      setActionModel(null)
    }
  }

  const deleteModel = async (name: string) => {
    setActionModel(name)
    try {
      await window.sweep.ollama.deleteModel(name)
      await refresh()
    } finally {
      setActionModel(null)
      setDeleteTarget(null)
    }
  }

  const totalSize = models.reduce((s, m) => s + m.size, 0)
  const maxSize = Math.max(...models.map((m) => m.size), 1)

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Ollama Manager</h1>
          <p className="page-subtitle">{models.length} models, {formatBytes(totalSize)} total, {running.length} running</p>
        </div>
        <button className="btn btn-ghost" onClick={refresh} disabled={loading}>
          {loading ? <Loader size={14} className="spinner" /> : <RefreshCw size={14} />}
          Refresh
        </button>
      </div>

      {running.length > 0 && (
        <GlassPanel title="Running Models" subtitle="Currently loaded in VRAM" className="stat-card green" style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {running.map((r) => (
              <div
                key={r.name}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 14px', borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-green-dim)', border: '1px solid rgba(52, 211, 153, 0.15)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Cpu size={14} color="var(--accent-green)" />
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-heading)' }}>{r.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>VRAM: {formatBytes(r.vramSize)}</span>
                  <button
                    className="btn btn-warning"
                    style={{ padding: '4px 10px', fontSize: '11px' }}
                    onClick={() => unloadModel(r.name)}
                    disabled={actionModel === r.name}
                  >
                    {actionModel === r.name ? <Loader size={12} className="spinner" /> : <Square size={12} />}
                    Unload
                  </button>
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
      )}

      <GlassPanel title="All Models" noPadding>
        {models.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            {loading ? 'Loading...' : 'No models found. Is Ollama running?'}
          </div>
        ) : (
          <div>
            {models.map((m) => {
              const active = isRunning(m.name)
              return (
                <div
                  key={m.name}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 20px',
                    borderBottom: '1px solid var(--border-subtle)'
                  }}
                >
                  <Bot size={18} color={active ? 'var(--accent-green)' : 'var(--text-muted)'} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-heading)' }}>{m.name}</span>
                      {active && <span className="badge badge-safe">Running</span>}
                      {m.details && (
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {m.details.parameterSize} {m.details.quantizationLevel}
                        </span>
                      )}
                    </div>
                    <SizeBar value={m.size} max={maxSize} color={active ? 'var(--accent-green)' : 'var(--accent-blue)'} height={3} />
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', minWidth: '70px', textAlign: 'right' }}>{formatBytes(m.size)}</span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {active ? (
                      <button
                        className="btn btn-warning"
                        style={{ padding: '4px 10px', fontSize: '11px' }}
                        onClick={() => unloadModel(m.name)}
                        disabled={actionModel === m.name}
                      >
                        <Square size={12} /> Unload
                      </button>
                    ) : (
                      <button
                        className="btn btn-success"
                        style={{ padding: '4px 10px', fontSize: '11px' }}
                        onClick={() => loadModel(m.name)}
                        disabled={actionModel === m.name}
                      >
                        <Play size={12} /> Load
                      </button>
                    )}
                    <button
                      className="btn btn-danger"
                      style={{ padding: '4px 10px', fontSize: '11px' }}
                      onClick={() => setDeleteTarget(m.name)}
                      disabled={actionModel === m.name}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </GlassPanel>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Model"
        message={`Permanently delete "${deleteTarget}". You'll need to pull it again to use it.`}
        tier="caution"
        onConfirm={() => deleteTarget && deleteModel(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
