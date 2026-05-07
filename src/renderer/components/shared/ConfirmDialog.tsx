import { useState, useEffect } from 'react'
import { AlertTriangle } from 'lucide-react'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  tier: 'safe' | 'caution' | 'danger'
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ open, title, message, tier, onConfirm, onCancel }: ConfirmDialogProps) {
  const [typed, setTyped] = useState('')

  // Reset typed input each time dialog opens so prior "DELETE" doesn't persist
  useEffect(() => {
    if (open) setTyped('')
  }, [open])

  if (!open) return null

  const needsType = tier === 'danger'
  const canConfirm = !needsType || typed === 'DELETE'

  return (
    <div className="dialog-overlay" onClick={onCancel}>
      <div className="dialog-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <AlertTriangle
            size={20}
            color={tier === 'danger' ? 'var(--error)' : 'var(--warning)'}
          />
          <div>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-heading)' }}>{title}</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: 1.5 }}>
              {message}
            </p>
          </div>
        </div>
        {needsType && (
          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
              Type DELETE to confirm
            </label>
            <input
              className="input"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="DELETE"
              autoFocus
            />
          </div>
        )}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button
            className={`btn ${tier === 'danger' ? 'btn-danger' : 'btn-warning'}`}
            disabled={!canConfirm}
            onClick={onConfirm}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}
