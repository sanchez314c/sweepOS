import { useState, useEffect, useCallback } from 'react'
import { GlassPanel } from '@/components/layout/GlassPanel'
import { ProgressRing } from '@/components/shared/ProgressRing'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { ScanSearch, Trash2, Loader, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react'
import type { SmartScanResult, ScanProgress } from '@/types'

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 2 ? 1 : 0)} ${units[i]}`
}

const MODULE_COLORS: Record<string, string> = {
  cache: 'var(--accent-cyan)',
  aiCache: 'var(--accent-blue)',
  systemCache: 'var(--accent-green)',
  trash: 'var(--accent-yellow)'
}

export function SmartScan() {
  const [scanning, setScanning] = useState(false)
  const [cleaning, setCleaning] = useState(false)
  const [result, setResult] = useState<SmartScanResult | null>(null)
  const [progress, setProgress] = useState<Record<string, ScanProgress>>({})
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    const unsub = window.sweep.smartScan.onProgress((p: ScanProgress) => {
      setProgress((prev) => ({ ...prev, [p.module]: p }))
    })
    return unsub
  }, [])

  const runScan = useCallback(async () => {
    setScanning(true)
    setResult(null)
    setProgress({})
    setSelected(new Set())
    try {
      const r = await window.sweep.smartScan.run()
      setResult(r)
      const safeIds = new Set<string>()
      for (const mod of r.modules) {
        for (const item of mod.items) {
          if (item.tier === 'safe') safeIds.add(`${mod.module}:${item.id}`)
        }
      }
      setSelected(safeIds)
    } finally {
      setScanning(false)
    }
  }, [])

  const toggleItem = (key: string) => {
    const next = new Set(selected)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    setSelected(next)
  }

  const selectedSize = result
    ? result.modules.reduce((sum, mod) => {
        return sum + mod.items.filter((i) => selected.has(`${mod.module}:${i.id}`)).reduce((s, i) => s + i.size, 0)
      }, 0)
    : 0

  const hasDangerSelected = result
    ? result.modules.some((mod) =>
        mod.items.some((i) => selected.has(`${mod.module}:${i.id}`) && i.tier === 'danger')
      )
    : false

  const runClean = useCallback(async () => {
    if (!result) return
    setCleaning(true)
    try {
      // Group selected items by module and dispatch to the correct handler
      const byModule: Record<string, string[]> = {}
      for (const key of selected) {
        const sep = key.indexOf(':')
        if (sep === -1) continue
        const mod = key.slice(0, sep)
        const id = key.slice(sep + 1)
        if (!byModule[mod]) byModule[mod] = []
        byModule[mod].push(id)
      }

      const ops: Promise<unknown>[] = []
      if (byModule.cache?.length) {
        const targets = result.modules
          .find((m) => m.module === 'cache')
          ?.items.filter((i) => byModule.cache.includes(i.id))
          .map((i) => ({ id: i.id, name: i.name, path: i.path })) ?? []
        ops.push(window.sweep.cache.clean(targets))
      }
      if (byModule.aiCache?.length) ops.push(window.sweep.aiCache.clean(byModule.aiCache))
      if (byModule.systemCache?.length) {
        const nonJournal = byModule.systemCache.filter((id) => id !== 'journal')
        if (nonJournal.length) ops.push(window.sweep.systemCache.clean(nonJournal))
        if (byModule.systemCache.includes('journal')) ops.push(window.sweep.systemCache.vacuumJournal('200M'))
      }
      if (byModule.trash?.length) ops.push(window.sweep.trash.empty())

      await Promise.allSettled(ops)
      // Re-scan after cleaning
      const r = await window.sweep.smartScan.run()
      setResult(r)
      setSelected(new Set())
    } finally {
      setCleaning(false)
    }
  }, [result, selected])

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Smart Scan</h1>
          <p className="page-subtitle">Scan all modules at once, clean what you want</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-primary" onClick={runScan} disabled={scanning}>
            {scanning ? <Loader size={14} className="spinner" /> : <Sparkles size={14} />}
            {scanning ? 'Scanning...' : 'Start Scan'}
          </button>
        </div>
      </div>

      {scanning && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
          {['cache', 'aiCache', 'systemCache', 'trash'].map((key) => {
            const p = progress[key]
            const isDone = p?.status === 'done'
            const isError = p?.status === 'error'
            return (
              <div key={key} className="stat-card" style={{ textAlign: 'center', padding: '24px 16px' }}>
                <ProgressRing
                  value={isDone ? 1 : 0}
                  max={1}
                  size={56}
                  strokeWidth={4}
                  color={isError ? 'var(--error)' : MODULE_COLORS[key]}
                />
                <div style={{ marginTop: '12px', fontSize: '12px', fontWeight: 600, color: 'var(--text-heading)' }}>
                  {p?.label || key}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {isDone ? (
                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', color: 'var(--accent-green)' }}>
                      <CheckCircle2 size={12} /> {formatBytes(p.bytes)}
                    </span>
                  ) : isError ? (
                    <span style={{ color: 'var(--error)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                      <AlertCircle size={12} /> Error
                    </span>
                  ) : (
                    <Loader size={12} className="spinner" />
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {result && (
        <>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: '16px', padding: '16px 20px', borderRadius: 'var(--radius-card)',
            background: 'var(--gradient-card)', border: '1px solid var(--glass-border)',
            boxShadow: 'var(--shadow-card)'
          }}>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Reclaimable</div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--accent-cyan)' }}>{formatBytes(result.totalReclaimable)}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Selected: {formatBytes(selectedSize)}</span>
              <button
                className="btn btn-primary"
                disabled={cleaning || selected.size === 0}
                onClick={() => hasDangerSelected ? setShowConfirm(true) : runClean()}
              >
                {cleaning ? <Loader size={14} className="spinner" /> : <Trash2 size={14} />}
                Clean Selected
              </button>
            </div>
          </div>

          {result.modules.filter((m) => m.items.length > 0).map((mod) => (
            <GlassPanel key={mod.module} title={mod.label} subtitle={`${formatBytes(mod.totalSize)} across ${mod.items.length} items`} noPadding className="mb-4" style={{ marginBottom: '12px' }}>
              {mod.items.map((item) => {
                const key = `${mod.module}:${item.id}`
                return (
                  <div
                    key={key}
                    onClick={() => toggleItem(key)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 20px',
                      borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer',
                      background: selected.has(key) ? 'var(--glass-bg)' : 'transparent'
                    }}
                  >
                    <div className={`checkbox ${selected.has(key) ? 'checked' : ''}`}>
                      {selected.has(key) && (
                        <svg width="10" height="10" viewBox="0 0 10 10">
                          <path d="M2 5L4 7L8 3" stroke="#050810" strokeWidth="1.5" fill="none" />
                        </svg>
                      )}
                    </div>
                    <span style={{ flex: 1, fontSize: '13px', color: 'var(--text-secondary)' }}>{item.name}</span>
                    <span className={`badge badge-${item.tier}`}>{item.tier}</span>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', minWidth: '70px', textAlign: 'right' }}>{formatBytes(item.size)}</span>
                  </div>
                )
              })}
            </GlassPanel>
          ))}
        </>
      )}

      {!scanning && !result && (
        <GlassPanel>
          <div style={{ padding: '60px', textAlign: 'center' }}>
            <ScanSearch size={48} color="var(--text-dim)" style={{ marginBottom: '16px' }} />
            <div style={{ fontSize: '15px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Ready to scan</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Click Start Scan to analyze all caches and reclaimable space</div>
          </div>
        </GlassPanel>
      )}

      <ConfirmDialog
        open={showConfirm}
        title="Clean Dangerous Caches"
        message="Your selection includes caches marked as DANGER. These may need to be rebuilt or re-downloaded. Continue?"
        tier="danger"
        onConfirm={() => { setShowConfirm(false); runClean() }}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  )
}
