import { Routes, Route } from 'react-router-dom'
import { Titlebar } from './components/layout/Titlebar'
import { Sidebar } from './components/layout/Sidebar'
import { StatusBar } from './components/layout/StatusBar'
import { Dashboard } from './pages/Dashboard'
import { PackageCache } from './pages/PackageCache'
import { AiCache } from './pages/AiCache'
import { SystemCache } from './pages/SystemCache'
import { Trash } from './pages/Trash'
import { GpuMonitor } from './pages/GpuMonitor'
import { OllamaManager } from './pages/OllamaManager'
import { SmartScan } from './pages/SmartScan'
import { SettingsPage } from './pages/Settings'

export function App() {
  return (
    <div className="app-container">
      <div className="drag-handle" />
      <Titlebar />
      <div className="app-body">
        <Sidebar />
        <main className="content-area">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dev-caches" element={<PackageCache />} />
            <Route path="/ai-caches" element={<AiCache />} />
            <Route path="/system" element={<SystemCache />} />
            <Route path="/trash" element={<Trash />} />
            <Route path="/gpu" element={<GpuMonitor />} />
            <Route path="/ollama" element={<OllamaManager />} />
            <Route path="/scan" element={<SmartScan />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
      <StatusBar />
    </div>
  )
}
