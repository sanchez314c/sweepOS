import { useEffect, useState, useCallback } from 'react'
import { GlassPanel } from '@/components/layout/GlassPanel'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { Trash2, Loader, RefreshCw } from 'lucide-react'
import type { TrashItem } from '@/types'

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 2 ? 1 : 0)} ${units[i]}`
}

export function Trash() {
  const [items, setItems] = useState<TrashItem[]>([])
  const [totalSize, setTotalSize] = useState(0)
  const [scanning, setScanning] = useState(false)
  const [emptying, setEmptying] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [showConfirm, setShowConfirm] = useState(false)

  const scan = useCallback(async () => {
    setScanning(true)
    try {
      const [items, size] = await Promise.all([
        window.sweep.trash.scan(),
        window.sweep.trash.getSize()
      ])
      setItems(items)
      setTotalSize(size)
    } finally {
      setScanning(false)
    }
  }, [])

  useEffect(() => { scan() }, [scan])

  const toggleAll = () => {
    if (selected.size === items.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(items.map((i) => i.name)))
    }
  }

  const toggle = (name: string) => {
    const next = new Set(selected)
    if (next.has(name)) next.delete(name)
    else next.add(name)
    setSelected(next)
  }

  const handleEmpty = async () => {
    setEmptying(true)
    try {
      if (selected.size === items.length || selected.size === 0) {
        await window.sweep.trash.empty()
      } else {
        await window.sweep.trash.empty(Array.from(selected))
      }
      await scan()
      setSelected(new Set())
    } finally {
      setEmptying(false)
      setShowConfirm(false)
    }
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Trash Manager</h1>
          <p className="page-subtitle">
            {items.length} items, {formatBytes(totalSize)} total
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-ghost" onClick={scan} disabled={scanning}>
            {scanning ? <Loader size={14} className="spinner" /> : <RefreshCw size={14} />}
            Refresh
          </button>
          <button
            className="btn btn-danger"
            onClick={() => setShowConfirm(true)}
            disabled={emptying || items.length === 0}
          >
            {emptying ? <Loader size={14} className="spinner" /> : <Trash2 size={14} />}
            {selected.size > 0 ? `Empty ${selected.size} items` : 'Empty All'}
          </button>
        </div>
      </div>

      <GlassPanel noPadding>
        {items.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Trash is empty
          </div>
        ) : (
          <div>
            <div
              style={{
                display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 20px',
                borderBottom: '1px solid var(--border-subtle)', background: 'var(--glass-bg)'
              }}
            >
              <div className={`checkbox ${selected.size === items.length ? 'checked' : ''}`} onClick={toggleAll}>
                {selected.size === items.length && (
                  <svg width="10" height="10" viewBox="0 0 10 10">
                    <path d="M2 5L4 7L8 3" stroke="#050810" strokeWidth="1.5" fill="none" />
                  </svg>
                )}
              </div>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.8px', flex: 1 }}>Name</span>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.8px', width: '100px', textAlign: 'right' }}>Size</span>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.8px', width: '160px', textAlign: 'right' }}>Deleted</span>
            </div>
            {items.map((item) => (
              <div
                key={item.name}
                onClick={() => toggle(item.name)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 20px',
                  borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer',
                  background: selected.has(item.name) ? 'var(--glass-bg)' : 'transparent',
                  transition: 'var(--transition-fast)'
                }}
              >
                <div className={`checkbox ${selected.has(item.name) ? 'checked' : ''}`}>
                  {selected.has(item.name) && (
                    <svg width="10" height="10" viewBox="0 0 10 10">
                      <path d="M2 5L4 7L8 3" stroke="#050810" strokeWidth="1.5" fill="none" />
                    </svg>
                  )}
                </div>
                <span style={{ flex: 1, fontSize: '13px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
                <span style={{ width: '100px', textAlign: 'right', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{formatBytes(item.size)}</span>
                <span style={{ width: '160px', textAlign: 'right', fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(item.deletedAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </GlassPanel>

      <ConfirmDialog
        open={showConfirm}
        title="Empty Trash"
        message={`Permanently delete ${selected.size > 0 ? selected.size : items.length} items. This cannot be undone.`}
        tier="caution"
        onConfirm={handleEmpty}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  )
}
