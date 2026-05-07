import { useEffect, useState } from 'react'
import { useCacheScan } from '@/hooks/useScan'
import { GlassPanel } from '@/components/layout/GlassPanel'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { SizeBar } from '@/components/shared/SizeBar'
import { ScanSearch, Trash2, Loader } from 'lucide-react'

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 2 ? 1 : 0)} ${units[i]}`
}

const ICONS: Record<string, string> = {
  pip: '🐍', npm: '📦', conda: '🐍', yarn: '🧶', pnpm: '⚡', bun: '🍞', cargo: '🦀'
}

export function PackageCache() {
  const { results, scanning, cleaning, cleaned, scan, clean } = useCacheScan()
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => { scan() }, [scan])

  useEffect(() => {
    const safe = new Set(results.filter((r) => r.tier === 'safe').map((r) => r.id))
    setSelected(safe)
  }, [results])

  const totalSize = results.reduce((s, r) => s + r.size, 0)
  const selectedSize = results.filter((r) => selected.has(r.id)).reduce((s, r) => s + r.size, 0)
  const maxSize = Math.max(...results.map((r) => r.size), 1)
  const hasDanger = results.some((r) => selected.has(r.id) && r.tier === 'danger')

  const toggle = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  const handleClean = () => {
    if (hasDanger) {
      setShowConfirm(true)
    } else {
      clean(Array.from(selected))
    }
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Dev Caches</h1>
          <p className="page-subtitle">Package manager caches: pip, npm, conda, yarn, pnpm, bun, cargo</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-ghost" onClick={scan} disabled={scanning}>
            {scanning ? <Loader size={14} className="spinner" /> : <ScanSearch size={14} />}
            Scan
          </button>
          <button className="btn btn-primary" onClick={handleClean} disabled={cleaning || selected.size === 0}>
            {cleaning ? <Loader size={14} className="spinner" /> : <Trash2 size={14} />}
            Clean {selectedSize > 0 ? formatBytes(selectedSize) : ''}
          </button>
        </div>
      </div>

      {cleaned.length > 0 && (
        <div style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'var(--accent-green-dim)', border: '1px solid rgba(52, 211, 153, 0.2)' }}>
          <span style={{ color: 'var(--accent-green)', fontSize: '13px', fontWeight: 600 }}>
            Cleaned: {formatBytes(cleaned.reduce((s, c) => s + c.freedBytes, 0))} freed
          </span>
        </div>
      )}

      <GlassPanel title={`Found ${results.length} caches`} subtitle={totalSize > 0 ? `${formatBytes(totalSize)} total` : undefined} noPadding>
        {results.length === 0 && !scanning ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            {scanning ? 'Scanning...' : 'No caches found. Click Scan to check.'}
          </div>
        ) : (
          <div>
            {results.map((r) => (
              <div
                key={r.id}
                onClick={() => toggle(r.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 20px',
                  borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer',
                  background: selected.has(r.id) ? 'var(--glass-bg)' : 'transparent',
                  transition: 'var(--transition-fast)'
                }}
              >
                <div className={`checkbox ${selected.has(r.id) ? 'checked' : ''}`}>
                  {selected.has(r.id) && (
                    <svg width="10" height="10" viewBox="0 0 10 10">
                      <path d="M2 5L4 7L8 3" stroke="#050810" strokeWidth="1.5" fill="none" />
                    </svg>
                  )}
                </div>
                <span style={{ fontSize: '18px', width: '24px', textAlign: 'center' }}>{ICONS[r.id] || '📁'}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-heading)' }}>{r.name}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className={`badge badge-${r.tier}`}>{r.tier}</span>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{formatBytes(r.size)}</span>
                    </div>
                  </div>
                  <SizeBar value={r.size} max={maxSize} color={r.tier === 'danger' ? 'var(--error)' : r.tier === 'caution' ? 'var(--accent-yellow)' : 'var(--accent-cyan)'} height={4} />
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassPanel>

      <ConfirmDialog
        open={showConfirm}
        title="Clean Dangerous Caches"
        message="You selected caches marked as DANGER. These may take time to re-download. Type DELETE to confirm."
        tier="danger"
        onConfirm={() => { setShowConfirm(false); clean(Array.from(selected)) }}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  )
}
