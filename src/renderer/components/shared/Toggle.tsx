interface ToggleProps {
  checked: boolean
  onChange: (val: boolean) => void
}

export function Toggle({ checked, onChange }: ToggleProps) {
  return (
    <div
      className={`toggle-track ${checked ? 'active' : ''}`}
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
    >
      <div className="toggle-thumb" />
    </div>
  )
}
