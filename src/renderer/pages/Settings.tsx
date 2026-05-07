import { GlassPanel } from '@/components/layout/GlassPanel'
import { Toggle } from '@/components/shared/Toggle'
import { useSetting } from '@/hooks/useSettings'

export function SettingsPage() {
  const [startMinimized, setStartMinimized] = useSetting('general.startMinimized', false)
  const [showTrayIcon, setShowTrayIcon] = useSetting('general.showTrayIcon', true)
  const [autoCleanSafe, setAutoCleanSafe] = useSetting('scan.autoCleanSafe', false)
  const [journalMaxSize, setJournalMaxSize] = useSetting('cleaning.journalMaxSize', '200M')
  const [totalReclaimed, , loadingHistory] = useSetting<number>('history.totalReclaimed', 0)

  function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B'
    const units = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return `${(bytes / Math.pow(1024, i)).toFixed(i > 2 ? 1 : 0)} ${units[i]}`
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Configure SweepOS behavior</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <GlassPanel title="General" subtitle="Application behavior">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-heading)' }}>Start Minimized</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Launch to system tray instead of window</div>
              </div>
              <Toggle checked={startMinimized} onChange={setStartMinimized} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-heading)' }}>System Tray Icon</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Show SweepOS in the system tray</div>
              </div>
              <Toggle checked={showTrayIcon} onChange={setShowTrayIcon} />
            </div>
          </div>
        </GlassPanel>

        <GlassPanel title="Scanning" subtitle="Smart Scan defaults">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-heading)' }}>Auto-Clean Safe Items</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Automatically clean green-tier items after scan</div>
              </div>
              <Toggle checked={autoCleanSafe} onChange={setAutoCleanSafe} />
            </div>
          </div>
        </GlassPanel>

        <GlassPanel title="Cleaning" subtitle="Cleaning behavior defaults">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-heading)' }}>Journal Max Size</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Target size when vacuuming journal logs</div>
            </div>
            <select
              className="input"
              style={{ width: '120px' }}
              value={journalMaxSize}
              onChange={(e) => setJournalMaxSize(e.target.value)}
            >
              <option value="100M">100 MB</option>
              <option value="200M">200 MB</option>
              <option value="500M">500 MB</option>
              <option value="1G">1 GB</option>
            </select>
          </div>
        </GlassPanel>

        <GlassPanel title="History" subtitle="Lifetime statistics">
          <div className="stat-card cyan" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>Total Space Reclaimed</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--accent-cyan)' }}>
              {loadingHistory ? '...' : formatBytes(totalReclaimed)}
            </div>
          </div>
        </GlassPanel>
      </div>
    </div>
  )
}
