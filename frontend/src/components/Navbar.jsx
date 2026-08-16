import React from 'react'
import { NavLink } from 'react-router-dom'
import '../styles/navbar.css'

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <NavLink to="/" className="navbar-logo">
          <span className="logo-icon">👁️</span>
          <span className="logo-text">VisionAttend</span>
        </NavLink>
      </div>
      
      <div className="navbar-menu">
        <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end>
          📊 Dashboard
        </NavLink>
        <NavLink to="/camera" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          🎥 Live Camera
        </NavLink>
        <NavLink to="/recognition" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          🔍 Photo Attendance
        </NavLink>
        <NavLink to="/register" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          ➕ Register User
        </NavLink>
        <NavLink to="/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          👥 Users
        </NavLink>
        <NavLink to="/history" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          📜 History
        </NavLink>
      </div>
    </nav>
  )
}
