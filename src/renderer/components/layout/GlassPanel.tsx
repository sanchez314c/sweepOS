import type { CSSProperties, ReactNode } from 'react'

interface GlassPanelProps {
  children: ReactNode
  title?: string
  subtitle?: string
  actions?: ReactNode
  className?: string
  noPadding?: boolean
  style?: CSSProperties
}

export function GlassPanel({ children, title, subtitle, actions, className = '', noPadding, style }: GlassPanelProps) {
  return (
    <div className={`glass-panel ${className}`} style={style}>
      {title && (
        <div className="glass-panel-header">
          <div>
            <h2 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-heading)' }}>{title}</h2>
            {subtitle && (
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{subtitle}</p>
            )}
          </div>
          {actions && <div style={{ display: 'flex', gap: '8px' }}>{actions}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'glass-panel-body'}>
        {children}
      </div>
    </div>
  )
}
