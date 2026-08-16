import React from 'react'
import { Scan, CheckCircle2, AlertCircle, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react'

export default function FaceScannerOverlay({ 
  state = 'scanning', // 'idle' | 'scanning' | 'verifying' | 'recognized' | 'already_marked' | 'unknown' | 'multiple'
  confidence = 0,
  userName = null
}) {
  const isRecognized = state === 'recognized'
  const isAlreadyMarked = state === 'already_marked'
  const isUnknown = state === 'unknown'
  const isMultiple = state === 'multiple'
  const isVerifying = state === 'verifying'
  const isScanning = state === 'scanning'

  const getBorderColor = () => {
    if (isRecognized) return 'var(--success)'
    if (isAlreadyMarked) return 'var(--info)'
    if (isUnknown) return 'var(--warning)'
    if (isMultiple) return 'var(--danger)'
    if (isVerifying) return 'var(--accent-primary)'
    return 'var(--accent-primary)'
  }

  const activeColor = getBorderColor()

  return (
    <div className="face-scanner-overlay" pointerEvents="none">
      {/* Dynamic Reticle Target Box */}
      <div 
        className={`reticle-box ${isScanning ? 'is-scanning' : ''} ${isRecognized ? 'is-success' : ''}`}
        style={{ borderColor: `${activeColor}40` }}
      >
        {/* Corner Brackets */}
        <div className="reticle-corner top-left" style={{ borderColor: activeColor }} />
        <div className="reticle-corner top-right" style={{ borderColor: activeColor }} />
        <div className="reticle-corner bottom-left" style={{ borderColor: activeColor }} />
        <div className="reticle-corner bottom-right" style={{ borderColor: activeColor }} />

        {/* Central Scan Beam */}
        {isScanning && (
          <div className="reticle-scan-beam" style={{ background: `linear-gradient(180deg, transparent, ${activeColor}80, transparent)` }} />
        )}

        {/* Center Crosshairs */}
        <div className="reticle-crosshair cross-h" style={{ backgroundColor: `${activeColor}60` }} />
        <div className="reticle-crosshair cross-v" style={{ backgroundColor: `${activeColor}60` }} />

        {/* Center State Badge */}
        {isRecognized && (
          <div className="reticle-badge badge-success-pulse">
            <CheckCircle2 size={24} />
            <span className="reticle-badge-name">{userName}</span>
            {confidence > 0 && (
              <span className="reticle-badge-confidence">{(confidence * 100).toFixed(0)}% MATCH</span>
            )}
          </div>
        )}

        {isAlreadyMarked && (
          <div className="reticle-badge badge-info-pulse">
            <ShieldCheck size={22} />
            <span className="reticle-badge-name">{userName}</span>
            <span className="reticle-badge-sub">Already Recorded Today</span>
          </div>
        )}

        {isUnknown && (
          <div className="reticle-badge badge-warning-pulse">
            <AlertTriangle size={22} />
            <span className="reticle-badge-sub">Unknown Profile</span>
          </div>
        )}

        {isMultiple && (
          <div className="reticle-badge badge-danger-pulse">
            <AlertCircle size={22} />
            <span className="reticle-badge-sub">Multiple Faces Detected</span>
          </div>
        )}

        {isVerifying && (
          <div className="reticle-badge badge-verifying-pulse">
            <RefreshCw size={20} className="animate-spin" />
            <span className="reticle-badge-sub">Verifying Biometrics...</span>
          </div>
        )}
      </div>
    </div>
  )
}
