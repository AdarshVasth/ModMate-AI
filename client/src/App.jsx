import React, { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Moderation from './pages/Moderation'
import Analytics from './pages/Analytics'
import { getAnalytics } from './utils/api'
import { Bell, Search, Moon, Wifi, WifiOff } from 'lucide-react'

function Topbar({ activePage }) {
  const titles = {
    dashboard: 'Dashboard',
    moderation: 'Moderation Queue',
    analytics: 'Analytics',
  }

  return (
    <header className="sticky top-0 z-30 flex items-center gap-4 px-6 py-3.5 bg-reddit-darker/80 backdrop-blur-xl border-b border-reddit-border">
      <div className="flex-1">
        <h2 className="font-display font-semibold text-sm text-reddit-text">
          {titles[activePage] || 'ModMate'}
        </h2>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 bg-reddit-card border border-reddit-border rounded-lg px-3 py-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs font-mono text-reddit-subtle">API live</span>
        </div>

        <button className="w-8 h-8 rounded-lg flex items-center justify-center text-reddit-subtle hover:text-reddit-text hover:bg-reddit-muted transition-all">
          <Bell size={15} />
        </button>

        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-reddit-orange to-orange-700 flex items-center justify-center text-white text-xs font-bold">
          M
        </div>
      </div>
    </header>
  )
}

export default function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [activeFilter, setActiveFilter] = useState('all')
  const [stats, setStats] = useState(null)

  useEffect(() => {
    getAnalytics().then(setStats).catch(console.error)
  }, [])

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard setActivePage={setActivePage} />
      case 'moderation': return <Moderation activeFilter={activeFilter} />
      case 'analytics': return <Analytics />
      default: return <Dashboard setActivePage={setActivePage} />
    }
  }

  return (
    <div className="flex h-screen bg-reddit-darker overflow-hidden">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#141418',
            color: '#E8E8F0',
            border: '1px solid #1E1E26',
            fontFamily: 'DM Sans',
            fontSize: '13px',
          },
          success: { iconTheme: { primary: '#4ADE80', secondary: '#141418' } },
          error: { iconTheme: { primary: '#F87171', secondary: '#141418' } },
        }}
      />

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        activeFilter={activeFilter}
        setActiveFilter={setActiveFilter}
        stats={stats}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar activePage={activePage} />
        <main className="flex-1 overflow-y-auto">
          {renderPage()}
        </main>
      </div>
    </div>
  )
}
