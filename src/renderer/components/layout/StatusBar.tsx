export function StatusBar() {
  return (
    <div className="status-bar">
      <div className="status-left">
        <div className="status-indicator" />
        <span>Status: Ready</span>
        <span className="status-pipe">|</span>
        <span>9 modules</span>
      </div>
      <div className="status-right">
        <span className="app-version">v1.0.0</span>
      </div>
    </div>
  )
}
