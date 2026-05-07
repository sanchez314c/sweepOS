interface SizeBarProps {
  value: number
  max: number
  color?: string
  height?: number
}

export function SizeBar({ value, max, color = 'var(--accent-cyan)', height = 6 }: SizeBarProps) {
  const percent = max > 0 ? Math.min((value / max) * 100, 100) : 0
  return (
    <div className="size-bar" style={{ height }}>
      <div
        className="size-bar-fill"
        style={{ width: `${percent}%`, background: color }}
      />
    </div>
  )
}
