import React from 'react'

export default function ConfidenceMeter({ score = 0, size = 68, strokeWidth = 6, label = 'Match Score', showLabel = true, variant = 'circular' }) {
  // score is 0.0 to 1.0 (or 0 to 100)
  const normalized = score > 1 ? score / 100 : score
  const percent = Math.min(Math.max(Math.round(normalized * 1000) / 10, 0), 100)
  
  // Dynamic color based on threshold confidence
  const getColor = (pct) => {
    if (pct >= 85) return 'var(--success)'
    if (pct >= 70) return 'var(--accent-primary)'
    if (pct >= 50) return 'var(--warning)'
    return 'var(--danger)'
  }

  const activeColor = getColor(percent)

  if (variant === 'linear') {
    return (
      <div className="confidence-linear-wrap">
        <div className="confidence-linear-header">
          <span className="confidence-label">{label}</span>
          <span className="confidence-val" style={{ color: activeColor }}>
            {percent.toFixed(1)}%
          </span>
        </div>
        <div className="confidence-bar-bg">
          <div 
            className="confidence-bar-fill" 
            style={{ 
              width: `${percent}%`, 
              backgroundColor: activeColor,
              boxShadow: `0 0 10px ${activeColor}40`
            }} 
          />
        </div>
      </div>
    )
  }

  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (percent / 100) * circumference

  return (
    <div className="confidence-meter-container" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="confidence-svg">
        {/* Track Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={activeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          style={{
            transition: 'stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1), stroke 0.3s ease',
            transform: 'rotate(-90deg)',
            transformOrigin: '50% 50%',
            filter: `drop-shadow(0 0 4px ${activeColor}60)`
          }}
        />
      </svg>
      <div className="confidence-inner-text">
        <span className="confidence-number" style={{ color: 'var(--text-primary)' }}>
          {percent.toFixed(0)}<span className="confidence-symbol">%</span>
        </span>
        {showLabel && <span className="confidence-sub">{label}</span>}
      </div>
    </div>
  )
}
