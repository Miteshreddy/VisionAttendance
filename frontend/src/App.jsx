import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ToastProvider } from './context/ToastContext'
import { ThemeProvider } from './context/ThemeContext'
import AppShell from './components/AppShell'
import ScrollToTop from './components/ScrollToTop'

import Dashboard from './pages/Dashboard'
import LiveAttendance from './pages/LiveAttendance'
import PhotoAttendance from './pages/PhotoAttendance'
import People from './pages/People'
import RegisterPerson from './pages/RegisterPerson'
import AttendanceHistory from './pages/AttendanceHistory'
import SystemHealth from './pages/SystemHealth'
import Settings from './pages/Settings'

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <ScrollToTop />
          <AppShell>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/camera" element={<LiveAttendance />} />
              <Route path="/recognition" element={<PhotoAttendance />} />
              <Route path="/users" element={<People />} />
              <Route path="/register" element={<RegisterPerson />} />
              <Route path="/history" element={<AttendanceHistory />} />
              <Route path="/system" element={<SystemHealth />} />
              <Route path="/settings" element={<Settings />} />
              
              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppShell>
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  )
}
