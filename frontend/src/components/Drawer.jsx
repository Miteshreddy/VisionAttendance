import React, { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Drawer({ isOpen, onClose, title, subtitle, badge, children, footer }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div 
        className="drawer-container" 
        onClick={(e) => e.stopPropagation()}
        tabIndex="-1"
      >
        <div className="drawer-header">
          <div className="drawer-title-group">
            <div className="drawer-title-row">
              <h2 className="drawer-title">{title}</h2>
              {badge && <span className="drawer-badge">{badge}</span>}
            </div>
            {subtitle && (
              <p className="drawer-subtitle">{subtitle}</p>
            )}
          </div>

          <button 
            onClick={onClose} 
            className="drawer-close-btn"
            aria-label="Close drawer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {children}
        </div>

        {footer && (
          <div className="drawer-footer">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
