import React from 'react'
import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Camera, 
  Image as ImageIcon, 
  Users, 
  UserPlus, 
  History, 
  Activity, 
  Sliders, 
  ScanFace,
  ChevronRight,
  ShieldCheck
} from 'lucide-react'

export default function Sidebar({ isOpen, onClose }) {
  const navSections = [
    {
      title: 'Attendance',
      items: [
        { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/camera', label: 'Live Attendance', icon: Camera, badge: 'Live' },
        { to: '/recognition', label: 'Photo Attendance', icon: ImageIcon },
      ]
    },
    {
      title: 'Management',
      items: [
        { to: '/users', label: 'People Directory', icon: Users },
        { to: '/register', label: 'Register Person', icon: UserPlus },
        { to: '/history', label: 'Attendance History', icon: History },
      ]
    },
    {
      title: 'System',
      items: [
        { to: '/system', label: 'System Health', icon: Activity },
        { to: '/settings', label: 'Settings', icon: Sliders },
      ]
    }
  ]

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div className="sidebar-mobile-backdrop" onClick={onClose} />
      )}

      <aside className={`app-sidebar ${isOpen ? 'mobile-open' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar-brand">
          <div className="brand-icon">
            <ScanFace size={20} />
          </div>
          <div className="brand-info">
            <span className="brand-title">VisionAttend</span>
            <span className="brand-subtitle">AI Biometric System</span>
          </div>
        </div>

        {/* Navigation Sections */}
        <nav className="sidebar-nav" aria-label="Main Navigation">
          {navSections.map((sec, sIdx) => (
            <div key={sIdx} className="nav-section">
              <div className="nav-section-title">{sec.title}</div>
              <div className="nav-section-links">
                {sec.items.map((item, iIdx) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={iIdx}
                      to={item.to}
                      end={item.end}
                      onClick={onClose}
                      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                      <div className="nav-item-icon-wrap">
                        <Icon className="nav-item-icon" size={17} />
                      </div>
                      <span className="nav-item-text">{item.label}</span>
                      {item.badge && (
                        <span className="nav-item-badge">{item.badge}</span>
                      )}
                      <ChevronRight size={13} className="nav-item-arrow" />
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer Status Pill */}
        <div className="sidebar-footer">
          <div className="system-badge-pill" title="DeepFace FaceNet512 Biometric Engine">
            <span className="live-dot" />
            <div className="system-badge-text">
              <span className="system-engine-name">FaceNet512</span>
              <span className="system-engine-status">Engine Online</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
