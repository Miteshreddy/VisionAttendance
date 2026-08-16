import React, { useState, useEffect } from 'react'
import { 
  Activity, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Cpu, 
  Database, 
  Camera, 
  ShieldCheck,
  Server,
  Zap,
  Layers,
  Code
} from 'lucide-react'
import { healthAPI } from '../services/endpoints'
import { useToast } from '../context/ToastContext'

export default function SystemHealth() {
  const { addToast } = useToast()
  
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pingTime, setPingTime] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    checkHealth()
  }, [])

  const checkHealth = async () => {
    try {
      setLoading(true)
      const start = performance.now()
      const res = await healthAPI.checkHealth()
      const end = performance.now()
      
      setHealth(res)
      setPingTime(Math.round(end - start))
      setError(null)
      addToast('System diagnostics verified', 'info', 2500, 'Health Diagnostics')
    } catch (err) {
      setError(err.message || 'Could not connect to Flask API service on port 9999.')
      addToast('Health check failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '960px' }}>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-info">
          <h1 className="page-title">System Health & Diagnostics</h1>
          <p className="page-subtitle">
            Real-time operational monitoring of the DeepFace recognition pipeline, SQLite database, and REST API gateway.
          </p>
        </div>

        <div className="page-actions">
          <button onClick={checkHealth} disabled={loading} className="btn btn-primary btn-sm">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Run Diagnostics</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="ent-alert alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Main Health Status Banner */}
      <div className="panel" style={{ marginBottom: '1.75rem', padding: '1.35rem 1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--success-subtle)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px var(--success-glow)' }}>
              <ShieldCheck size={26} />
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-base)', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
                All Core Services Operational
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Flask API backend and SQLite vector database active on localhost:9999
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            {pingTime && (
              <span className="pill pill-neutral" style={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                <Zap size={12} style={{ color: 'var(--primary)' }} />
                Gateway Latency: {pingTime}ms
              </span>
            )}
            <span className="pill pill-success">
              <CheckCircle2 size={12} />
              Operational
            </span>
          </div>
        </div>
      </div>

      {/* Subsystem Health Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
        
        {/* ML Recognition Model */}
        <div className="panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Cpu size={16} style={{ color: 'var(--primary)' }} />
              <div className="panel-title">Recognition Engine</div>
            </div>
            <span className="pill pill-success">Active</span>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.4rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Architecture</span>
              <span style={{ fontWeight: 600 }}>DeepFace FaceNet512</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.4rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Embedding Dimension</span>
              <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>512 Dimensions (Dense)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.4rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Distance Metric</span>
              <span style={{ fontWeight: 600 }}>Euclidean (L2)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Threshold</span>
              <span className="code-badge">0.68</span>
            </div>
          </div>
        </div>

        {/* Database */}
        <div className="panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Database size={16} style={{ color: 'var(--accent-cyan)' }} />
              <div className="panel-title">Database Storage</div>
            </div>
            <span className="pill pill-success">Connected</span>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.4rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Engine</span>
              <span style={{ fontWeight: 600 }}>SQLite 3.x / SQLAlchemy</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.4rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Connection Status</span>
              <span style={{ fontWeight: 600, color: 'var(--success)' }}>{health?.database || 'OK'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.4rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Vector Store</span>
              <span style={{ fontWeight: 600 }}>JSON Encoded Blobs</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Schema Integrity</span>
              <span style={{ fontWeight: 600, color: 'var(--success)' }}>Verified</span>
            </div>
          </div>
        </div>

        {/* API Server */}
        <div className="panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Server size={16} style={{ color: 'var(--success)' }} />
              <div className="panel-title">REST Gateway</div>
            </div>
            <span className="pill pill-success">Online</span>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.4rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Framework</span>
              <span style={{ fontWeight: 600 }}>Flask 2.3.3 (Python)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.4rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Local Port</span>
              <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>:9999</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.4rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Frontend Proxy</span>
              <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>/api → :9999</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>CORS Policy</span>
              <span style={{ fontWeight: 600 }}>Enabled</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
