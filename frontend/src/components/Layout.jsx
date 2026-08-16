import React from 'react'
import Sidebar from './Sidebar'
import Header from './Header'
import '../styles/layout.css'

export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-wrapper">
        <Header />
        <main className="page-container">
          {children}
        </main>
      </div>
    </div>
  )
}
