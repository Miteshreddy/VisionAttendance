import React, { useState } from 'react'
import { 
  Sliders, 
  Save, 
  ShieldAlert, 
  Clock, 
  CheckCircle2, 
  RefreshCw,
  Cpu,
  Palette,
  Sun,
  Moon,
  Zap,
  SlidersHorizontal
} from 'lucide-react'
import { useToast } from '../context/ToastContext'
import { useTheme } from '../context/ThemeContext'

export default function Settings() {
  const { addToast } = useToast()
  const { theme, setTheme } = useTheme()
  
  const [threshold, setThreshold] = useState(() => {
    return parseFloat(localStorage.getItem('visionattend_threshold') || '0.68')
  })
  const [cooldown, setCooldown] = useState(() => {
    return parseFloat(localStorage.getItem('visionattend_cooldown') || '4.5')
  })
  const [sessionStartTime, setSessionStartTime] = useState(() => {
    return localStorage.getItem('visionattend_start_time') || '09:00'
  })
  const [lateThresholdMinutes, setLateThresholdMinutes] = useState(() => {
    return parseInt(localStorage.getItem('visionattend_late_minutes') || '15')
  })
  const [duplicatePolicy, setDuplicatePolicy] = useState(() => {
    return localStorage.getItem('visionattend_dup_policy') || 'once_per_day'
  })

  const handleSave = (e) => {
    if (e) e.preventDefault()
    localStorage.setItem('visionattend_threshold', threshold.toString())
    localStorage.setItem('visionattend_cooldown', cooldown.toString())
    localStorage.setItem('visionattend_start_time', sessionStartTime)
    localStorage.setItem('visionattend_late_minutes', lateThresholdMinutes.toString())
    localStorage.setItem('visionattend_dup_policy', duplicatePolicy)
    addToast('Settings preferences saved successfully', 'success', 3500, 'Settings Saved')
  }

  const getThresholdLabel = (val) => {
    if (val <= 0.50) return { label: 'Strict (High Security)', color: 'var(--danger)' }
    if (val <= 0.72) return { label: 'Optimal (Recommended)', color: 'var(--success)' }
    return { label: 'Lenient (Tolerant)', color: 'var(--warning)' }
  }

  const thInfo = getThresholdLabel(threshold)

  return (
    <div style={{ maxWidth: '880px' }}>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-info">
          <h1 className="page-title">Settings & Configuration</h1>
          <p className="page-subtitle">
            Fine-tune facial recognition tolerance, cooldown debouncing, session schedule rules, and interface theme.
          </p>
        </div>

        <div className="page-actions">
          <button onClick={handleSave} className="btn btn-primary btn-sm">
            <Save size={14} />
            <span>Save Settings</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Appearance & Theme Section */}
        <div className="panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <Palette size={16} style={{ color: 'var(--primary)' }} />
              <div className="panel-title">Interface Appearance</div>
            </div>
          </div>

          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setTheme('light')}
                style={{
                  flex: 1,
                  minWidth: '180px',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  border: `2px solid ${theme === 'light' ? 'var(--primary)' : 'var(--border-subtle)'}`,
                  backgroundColor: theme === 'light' ? 'var(--primary-subtle)' : 'var(--bg-surface-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-full)', backgroundColor: '#FFFFFF', color: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)' }}>
                  <Sun size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>Light Mode</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Clean high-contrast theme</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTheme('dark')}
                style={{
                  flex: 1,
                  minWidth: '180px',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  border: `2px solid ${theme === 'dark' ? 'var(--primary)' : 'var(--border-subtle)'}`,
                  backgroundColor: theme === 'dark' ? 'var(--primary-subtle)' : 'var(--bg-surface-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-full)', backgroundColor: '#0B0F19', color: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)' }}>
                  <Moon size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>Dark Mode</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Low-light biometric dashboard</div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Face Recognition Parameters */}
        <div className="panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <Cpu size={16} style={{ color: 'var(--primary)' }} />
              <div className="panel-title">Biometric Parameters</div>
            </div>
          </div>

          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label className="field-label">Euclidean Distance Threshold</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="pill" style={{ backgroundColor: 'var(--bg-surface-secondary)', color: thInfo.color, border: '1px solid var(--border-subtle)' }}>
                    {thInfo.label}
                  </span>
                  <span className="code-badge" style={{ fontWeight: 700 }}>{threshold}</span>
                </div>
              </div>
              <input
                type="range"
                min="0.40"
                max="0.90"
                step="0.01"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                <span>Strict Match (0.40)</span>
                <span style={{ fontWeight: 600, color: 'var(--success)' }}>Default Optimal (0.68)</span>
                <span>Tolerant Match (0.90)</span>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label className="field-label">Camera Recognition Cooldown Buffer</label>
                <span className="code-badge" style={{ fontWeight: 700 }}>{cooldown}s</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="10.0"
                step="0.5"
                value={cooldown}
                onChange={(e) => setCooldown(parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
              />
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                Prevents rapid duplicate triggers while an attendee remains in the webcam viewfinder.
              </div>
            </div>
          </div>
        </div>

        {/* Duplicate Rules & Attendance Policy */}
        <div className="panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <Clock size={16} style={{ color: 'var(--accent-cyan)' }} />
              <div className="panel-title">Attendance Policy & Rules</div>
            </div>
          </div>

          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-field">
              <label className="field-label">Duplicate Check-in Enforcement</label>
              <select
                value={duplicatePolicy}
                onChange={(e) => setDuplicatePolicy(e.target.value)}
                className="ent-select"
              >
                <option value="once_per_day">Single Daily Check-in (Recommended for Classrooms & Offices)</option>
                <option value="allow_multiple">Multiple Check-ins (Clock In / Clock Out)</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div className="form-field">
                <label className="field-label">Session Start Time</label>
                <input
                  type="time"
                  value={sessionStartTime}
                  onChange={(e) => setSessionStartTime(e.target.value)}
                  className="ent-input"
                />
              </div>

              <div className="form-field">
                <label className="field-label">Late Grace Buffer (Minutes)</label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  value={lateThresholdMinutes}
                  onChange={(e) => setLateThresholdMinutes(parseInt(e.target.value))}
                  className="ent-input"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary btn-lg">
            <Save size={16} />
            <span>Save Configuration</span>
          </button>
        </div>

      </form>
    </div>
  )
}
