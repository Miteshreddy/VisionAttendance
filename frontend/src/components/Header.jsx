import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Clock } from 'lucide-react'

const routeTitles = {
  '/': 'Dashboard',
  '/camera': 'Live Camera Attendance',
  '/recognition': 'Photo Attendance',
  '/history': 'Attendance History',
  '/users': 'User Management',
  '/register': 'Register User',
}

export default function Header() {
  const location = useLocation()
  const currentTitle = routeTitles[location.pathname] || 'Attendance Management'
  
  const [timeString, setTimeString] = useState('')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setTimeString(
        now.toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric' 
        }) + ' • ' + 
        now.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      )
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <header className="top-header">
      <div className="header-breadcrumbs">
        <span className="breadcrumb-app">VisionAttend</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">{currentTitle}</span>
      </div>

      <div className="header-actions">
        <div className="header-clock">
          <Clock size={13} />
          <span>{timeString}</span>
        </div>

        <div className="header-divider"></div>

        <div className="user-badge">
          <div className="user-avatar-sm">AD</div>
          <span>Admin</span>
        </div>
      </div>
    </header>
  )
}
