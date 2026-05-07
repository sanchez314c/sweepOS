import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Brain,
  HardDrive,
  Trash2,
  Monitor,
  Bot,
  ScanSearch,
  Settings,
  PanelLeftClose,
  PanelLeft
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', section: 'overview' },
  { to: '/dev-caches', icon: Package, label: 'Dev Caches', section: 'modules' },
  { to: '/ai-caches', icon: Brain, label: 'AI Caches', section: 'modules' },
  { to: '/system', icon: HardDrive, label: 'System', section: 'modules' },
  { to: '/trash', icon: Trash2, label: 'Trash', section: 'modules' },
  { to: '/gpu', icon: Monitor, label: 'GPU', section: 'tools' },
  { to: '/ollama', icon: Bot, label: 'Ollama', section: 'tools' },
  { to: '/scan', icon: ScanSearch, label: 'Smart Scan', section: 'tools' },
  { to: '/settings', icon: Settings, label: 'Settings', section: 'config' }
]

const sectionLabels: Record<string, string> = {
  overview: 'Overview',
  modules: 'Cleaners',
  tools: 'Tools',
  config: 'Config'
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  let lastSection = ''

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-nav">
        {navItems.map((item) => {
          const showSection = item.section !== lastSection
          lastSection = item.section
          return (
            <div key={item.to}>
              {showSection && !collapsed && (
                <div className="sidebar-section">{sectionLabels[item.section]}</div>
              )}
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `sidebar-item ${isActive ? 'active' : ''}`
                }
              >
                <item.icon className="sidebar-icon" size={18} />
                <span className="sidebar-label">{item.label}</span>
              </NavLink>
            </div>
          )
        })}
      </div>
      <div className="sidebar-collapse-btn">
        <button
          className="sidebar-item"
          onClick={() => setCollapsed(!collapsed)}
          style={{ width: '100%', border: 'none', background: 'none' }}
        >
          {collapsed ? (
            <PanelLeft className="sidebar-icon" size={18} />
          ) : (
            <>
              <PanelLeftClose className="sidebar-icon" size={18} />
              <span className="sidebar-label">Collapse</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
