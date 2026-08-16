import React, { useState, useEffect } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { Clock, Camera, Sun, Moon, Menu, ShieldCheck, RefreshCw } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

const routeMeta = {
  '/': { title: 'Dashboard', category: 'Operations' },
  '/camera': { title: 'Live Attendance', category: 'Biometrics' },
  '/recognition': { title: 'Photo Attendance', category: 'Biometrics' },
  '/users': { title: 'People Directory', category: 'Management' },
  '/register': { title: 'Register Person', category: 'Management' },
  '/history': { title: 'Attendance History', category: 'Records' },
  '/system': { title: 'System Health', category: 'Diagnostics' },
  '/settings': { title: 'Settings', category: 'System' },
}

export default function Topbar({ onToggleSidebar }) {
  const location = useLocation()
  const currentMeta = routeMeta[location.pathname] || { title: 'VisionAttend', category: 'Operations' }
  const { theme, toggleTheme } = useTheme()
  
  const [timeString, setTimeString] = useState('')
  const [dateString, setDateString] = useState('')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setDateString(
        now.toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric' 
        })
      )
      setTimeString(
        now.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          second: '2-digit'
        })
      )
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <header className="app-topbar">
      {/* Left: Mobile Menu + Breadcrumbs */}
      <div className="topbar-left">
        <button 
          onClick={onToggleSidebar} 
          className="mobile-menu-btn"
          aria-label="Toggle Navigation Menu"
        >
          <Menu size={18} />
        </button>

        <div className="topbar-breadcrumbs">
          <span className="breadcrumb-category">{currentMeta.category}</span>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-active">{currentMeta.title}</span>
        </div>
      </div>

      {/* Right: Status, Theme Toggle, Live CTA & Profile */}
      <div className="topbar-actions">
        {/* System Online Status Pill */}
        <Link to="/system" className="topbar-status-pill" title="View System Diagnostics">
          <span className="status-indicator-dot" />
          <span className="status-indicator-label">Engine Active</span>
        </Link>

        {/* Live Clock */}
        <div className="topbar-clock">
          <Clock size={13} className="clock-icon" />
          <span className="clock-date">{dateString}</span>
          <span className="clock-sep">•</span>
          <span className="clock-time">{timeString}</span>
        </div>

        <div className="topbar-divider" />

        {/* Theme Toggle Button */}
        <button 
          onClick={toggleTheme} 
          className="topbar-icon-btn" 
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle Theme Mode"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Quick Launch CTA if not on camera page */}
        {location.pathname !== '/camera' && (
          <Link to="/camera" className="btn btn-primary btn-sm topbar-cta">
            <Camera size={13} />
            <span>Live Attendance</span>
          </Link>
        )}

        {/* Admin Profile Pill */}
        <div className="admin-pill">
          <div className="admin-avatar">AD</div>
          <div className="admin-info">
            <span className="admin-name">Admin</span>
          </div>
        </div>
      </div>
    </header>
  )
}
