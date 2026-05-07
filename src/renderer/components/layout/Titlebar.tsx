import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Info, Settings } from 'lucide-react'
import { AboutModal } from './AboutModal'
import appIcon from '@/assets/icon.png'

export function Titlebar() {
  const [aboutOpen, setAboutOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <>
      <div className="title-bar">
        <img src={appIcon} className="app-icon" alt="" draggable={false} />
        <span className="app-name">SweepOS</span>
        <span className="app-tagline">Linux System Maintenance</span>
        <div className="spacer" />
        <div className="title-bar-controls">
          <div className="title-bar-actions">
            <button
              className="title-bar-action about"
              onClick={() => setAboutOpen(true)}
              title="About"
            >
              <Info size={16} />
            </button>
            <button
              className="title-bar-action"
              onClick={() => navigate('/settings')}
              title="Settings"
            >
              <Settings size={16} />
            </button>
          </div>
          <div className="title-bar-window-controls">
            <button
              className="window-ctrl-btn"
              onClick={() => window.electronAPI?.windowMinimize()}
              title="Minimize"
            >
              &#x2500;
            </button>
            <button
              className="window-ctrl-btn"
              onClick={() => window.electronAPI?.windowMaximize()}
              title="Maximize"
            >
              &#x25A1;
            </button>
            <button
              className="window-ctrl-btn close"
              onClick={() => window.electronAPI?.windowClose()}
              title="Close"
            >
              &#x2715;
            </button>
          </div>
        </div>
      </div>
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </>
  )
}
