import React, { useState } from 'react'

export default function AttendanceChart({ data = {}, totalUsers = 0 }) {
  const [hoveredPoint, setHoveredPoint] = useState(null)

  // Format the weekly stats dictionary: { '2026-08-10': { present: 14, total: 14 }, ... }
  // or generate last 7 days keys if empty or partial
  const now = new Date()
  const days = []
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(now.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' })
    const dayShort = d.toLocaleDateString('en-US', { weekday: 'short' })
    
    const entry = data[dateStr] || { present: 0, total: 0 }
    const present = entry.present || 0
    const calculatedRate = totalUsers > 0 ? Math.round((present / totalUsers) * 100) : 0
    
    days.push({
      dateStr,
      dayLabel,
      dayShort,
      present,
      absent: Math.max(0, totalUsers - present),
      rate: calculatedRate
    })
  }

  // Chart Dimensions
  const width = 640
  const height = 200
  const paddingX = 45
  const paddingY = 30
  const chartW = width - paddingX * 2
  const chartH = height - paddingY * 2

  const maxVal = Math.max(totalUsers > 0 ? totalUsers : 10, ...days.map(d => d.present), 1)

  // Calculate coordinates
  const points = days.map((d, index) => {
    const x = paddingX + (index / (days.length - 1)) * chartW
    const y = height - paddingY - (d.present / maxVal) * chartH
    return { ...d, x, y }
  })

  // Create smooth Bezier curve path
  const createSmoothPath = (pts) => {
    if (pts.length < 2) return ''
    let path = `M ${pts[0].x} ${pts[0].y}`
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i]
      const p1 = pts[i + 1]
      const cx1 = p0.x + (p1.x - p0.x) / 2
      const cy1 = p0.y
      const cx2 = p0.x + (p1.x - p0.x) / 2
      const cy2 = p1.y
      path += ` C ${cx1} ${cy1}, ${cx2} ${cy2}, ${p1.x} ${p1.y}`
    }
    return path
  }

  const linePath = createSmoothPath(points)
  const areaPath = linePath + ` L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`

  // Grid lines
  const gridSteps = [0, 0.5, 1]

  return (
    <div className="attendance-chart-wrapper">
      <div className="attendance-chart-svg-container">
        <svg 
          viewBox={`0 0 ${width} ${height}`} 
          className="attendance-chart-svg"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.28" />
              <stop offset="85%" stopColor="var(--accent-primary)" stopOpacity="0.02" />
              <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {gridSteps.map((step, idx) => {
            const y = height - paddingY - step * chartH
            const val = Math.round(step * maxVal)
            return (
              <g key={idx} className="chart-grid-line">
                <line
                  x1={paddingX}
                  y1={y}
                  x2={width - paddingX}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text
                  x={paddingX - 10}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--text-muted)"
                  fontFamily="var(--font-mono)"
                >
                  {val}
                </text>
              </g>
            )
          })}

          {/* Area Fill */}
          <path d={areaPath} fill="url(#chartGradient)" />

          {/* Line Stroke */}
          <path
            d={linePath}
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="chart-main-line"
          />

          {/* Data Points */}
          {points.map((pt, idx) => {
            const isHovered = hoveredPoint?.dateStr === pt.dateStr
            return (
              <g 
                key={idx} 
                className="chart-point-group"
                onMouseEnter={() => setHoveredPoint(pt)}
                onMouseLeave={() => setHoveredPoint(null)}
                style={{ cursor: 'pointer' }}
              >
                {/* Active Hover Glow */}
                {isHovered && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="9"
                    fill="var(--accent-primary)"
                    opacity="0.25"
                    className="animate-pulse"
                  />
                )}
                {/* Outer Ring */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? '6' : '4.5'}
                  fill="var(--bg-surface)"
                  stroke="var(--accent-primary)"
                  strokeWidth="2.5"
                  style={{ transition: 'all 0.15s ease' }}
                />
                {/* Invisible Hit Area */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="18"
                  fill="transparent"
                />
                {/* X-axis Day Labels */}
                <text
                  x={pt.x}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isHovered ? '600' : '400'}
                  fill={isHovered ? 'var(--accent-primary)' : 'var(--text-secondary)'}
                >
                  {pt.dayShort}
                </text>
              </g>
            )
          })}
        </svg>

        {/* Floating Tooltip */}
        {hoveredPoint && (
          <div 
            className="chart-tooltip"
            style={{
              left: `${(hoveredPoint.x / width) * 100}%`,
              top: `${(hoveredPoint.y / height) * 100 - 15}%`
            }}
          >
            <div className="chart-tooltip-date">{hoveredPoint.dayLabel}</div>
            <div className="chart-tooltip-row">
              <span className="tooltip-dot" style={{ backgroundColor: 'var(--success)' }}></span>
              <span>Present: <strong>{hoveredPoint.present}</strong></span>
            </div>
            <div className="chart-tooltip-row">
              <span className="tooltip-dot" style={{ backgroundColor: 'var(--text-muted)' }}></span>
              <span>Absent: <strong>{hoveredPoint.absent}</strong></span>
            </div>
            {totalUsers > 0 && (
              <div className="chart-tooltip-rate">
                Rate: <strong>{hoveredPoint.rate}%</strong>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
