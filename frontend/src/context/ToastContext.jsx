import React, { createContext, useContext, useState, useCallback } from 'react'
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  // Gentle subtle sound notification using Web Audio API (no external audio files needed)
  const playTone = useCallback((type) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      if (audioCtx.state === 'suspended') {
        audioCtx.resume()
      }
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.connect(gain)
      gain.connect(audioCtx.destination)

      if (type === 'success') {
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime) // D5
        osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.12) // A5
        gain.gain.setValueAtTime(0.04, audioCtx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2)
        osc.start()
        osc.stop(audioCtx.currentTime + 0.2)
      } else if (type === 'error') {
        osc.frequency.setValueAtTime(320, audioCtx.currentTime)
        osc.frequency.exponentialRampToValueAtTime(220, audioCtx.currentTime + 0.15)
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.22)
        osc.start()
        osc.stop(audioCtx.currentTime + 0.22)
      }
    } catch {
      // Ignore audio failure if not allowed by browser autoplay policy
    }
  }, [])

  const addToast = useCallback((message, type = 'success', duration = 3800, title = null) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 7)
    
    // Play subtle audio cue if user interacted
    playTone(type)

    const newToast = { id, message, type, title: title || (type === 'success' ? 'Success' : type === 'error' ? 'Notice' : 'Information') }
    setToasts((prev) => [newToast, ...prev.slice(0, 4)]) // Max 5 stacked toasts
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, duration)
  }, [playTone])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="toast-container" role="region" aria-label="Notifications" aria-live="polite">
        {toasts.map((t) => (
          <div 
            key={t.id} 
            className={`toast-item toast-${t.type}`}
          >
            <div className="toast-icon-wrap">
              {t.type === 'success' && <CheckCircle2 size={16} />}
              {t.type === 'error' && <AlertCircle size={16} />}
              {t.type === 'warning' && <AlertTriangle size={16} />}
              {t.type === 'info' && <Info size={16} />}
            </div>

            <div className="toast-content">
              <div className="toast-title">{t.title}</div>
              <div className="toast-message">{t.message}</div>
            </div>

            <button 
              onClick={() => removeToast(t.id)} 
              className="toast-close"
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    return { addToast: () => {} }
  }
  return context
}
