interface ProgressRingProps {
  value: number
  max: number
  size?: number
  strokeWidth?: number
  color?: string
  label?: string
  sublabel?: string
}

export function ProgressRing({
  value,
  max,
  size = 100,
  strokeWidth = 6,
  color = 'var(--accent-cyan)',
  label,
  sublabel
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const percent = max > 0 ? Math.min(value / max, 1) : 0
  const offset = circumference - percent * circumference

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          className="progress-ring-bg"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <circle
          className="progress-ring-fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      {label && (
        <div style={{ textAlign: 'center', marginTop: '-' + (size / 2 + 14) + 'px', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-heading)' }}>{label}</div>
          {sublabel && (
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>{sublabel}</div>
          )}
        </div>
      )}
    </div>
  )
}
