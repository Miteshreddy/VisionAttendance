import React, { useState, useRef } from 'react'
import { 
  UploadCloud, 
  Image as ImageIcon, 
  CheckCircle2, 
  AlertCircle, 
  UserCheck, 
  RefreshCw,
  ScanFace,
  FileImage,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  UserX
} from 'lucide-react'
import { attendanceAPI, recognitionAPI } from '../services/endpoints'
import { useToast } from '../context/ToastContext'
import ConfidenceMeter from '../components/ConfidenceMeter'

export default function PhotoAttendance() {
  const { addToast } = useToast()
  
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  
  const fileInputRef = useRef(null)

  const handleImageFile = (file) => {
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file (JPG, PNG, WebP).')
        return
      }
      setImage(file)
      setPreview(URL.createObjectURL(file))
      setResult(null)
      setError(null)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFile(e.dataTransfer.files[0])
    }
  }

  const handleIdentify = async () => {
    if (!image) {
      setError('Please select or drop an image first.')
      return
    }

    try {
      setLoading(true)
      setError(null)
      setResult(null)
      
      // Step 1: Identify Face via Backend FaceNet512
      const recognitionResult = await recognitionAPI.identifyFace(image)
      
      if (recognitionResult.identified && recognitionResult.user) {
        // Step 2: Mark attendance in Backend SQLite
        const attendanceResult = await attendanceAPI.markByImage(image)
        
        setResult({
          type: 'success',
          user: recognitionResult.user,
          confidence: recognitionResult.confidence || 0.94,
          message: attendanceResult.message || 'Attendance verified and recorded successfully.',
        })
        addToast(`Attendance recorded for ${recognitionResult.user.name}`, 'success', 4000, 'Attendance Verified')
      } else {
        setResult({
          type: 'error',
          message: recognitionResult.message || 'No matching face embedding found in registered database.',
        })
        addToast('Person not recognized', 'error', 3500, 'Recognition Notice')
      }
    } catch (err) {
      setError(err.message || 'Recognition service failed to process image.')
      addToast(err.message || 'Processing error', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setImage(null)
    setPreview(null)
    setResult(null)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const getInitials = (name) => {
    if (!name) return '?'
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
  }

  return (
    <div style={{ maxWidth: '880px' }}>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-info">
          <h1 className="page-title">Photo Attendance</h1>
          <p className="page-subtitle">
            Upload single or group attendee portraits to perform offline 512-dimensional facial recognition.
          </p>
        </div>
      </div>

      {error && (
        <div className="ent-alert alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Upload Panel */}
      <div className="panel" style={{ marginBottom: '1.5rem' }}>
        <div className="panel-header">
          <div className="panel-title">Upload Photo</div>
          {preview && (
            <button onClick={handleClear} className="btn btn-ghost btn-sm">
              Clear Image
            </button>
          )}
        </div>

        <div className="panel-body">
          {/* Dropzone Container */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !preview && fileInputRef.current?.click()}
            style={{
              border: isDragging ? '2px dashed var(--primary)' : '2px dashed var(--border-medium)',
              backgroundColor: isDragging ? 'var(--primary-subtle)' : 'var(--bg-surface-secondary)',
              borderRadius: 'var(--radius-lg)',
              padding: preview ? '1.25rem' : '3rem 1.5rem',
              textAlign: 'center',
              cursor: preview ? 'default' : 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease'
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => handleImageFile(e.target.files[0])}
            />

            {preview ? (
              <div style={{ width: '100%', maxWidth: '440px', textAlign: 'center' }}>
                <img
                  src={preview}
                  alt="Upload preview"
                  style={{
                    width: '100%',
                    maxHeight: '320px',
                    objectFit: 'contain',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: '#0F172A',
                    boxShadow: 'var(--shadow-md)'
                  }}
                />
                <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn-secondary btn-sm"
                  >
                    <FileImage size={13} />
                    <span>Choose Different Photo</span>
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ width: '52px', height: '52px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--primary-subtle)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', boxShadow: '0 4px 12px var(--primary-glow)' }}>
                  <UploadCloud size={26} />
                </div>
                <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem', fontFamily: 'var(--font-display)' }}>
                  Click to browse or drag & drop photo
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '360px', margin: '0 auto' }}>
                  Supports high-resolution JPG, PNG, WebP images. Ensure face is well-lit and unobstructed.
                </div>
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={handleIdentify}
              disabled={loading || !image}
              className="btn btn-primary btn-lg"
            >
              {loading ? (
                <>
                  <RefreshCw size={15} className="animate-spin" />
                  <span>Extracting 512-Dim Vectors...</span>
                </>
              ) : (
                <>
                  <UserCheck size={16} />
                  <span>Identify & Record Attendance</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Results Breakdown */}
      {result && (
        <div className="panel" style={{ animation: 'badgePop 0.25s var(--ease-spring)' }}>
          <div className="panel-header">
            <div className="panel-title">Biometric Recognition Result</div>
            <span className={`pill ${result.type === 'success' ? 'pill-success' : 'pill-danger'}`}>
              {result.type === 'success' ? 'VERIFIED MATCH' : 'UNRECOGNIZED'}
            </span>
          </div>

          <div className="panel-body">
            {result.type === 'success' && result.user ? (
              <div style={{ padding: '1.5rem', backgroundColor: 'var(--success-subtle)', border: '1px solid var(--success-border)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className="person-avatar" style={{ width: '48px', height: '48px', backgroundColor: 'var(--success)', color: '#FFFFFF', fontSize: '16px' }}>
                      {getInitials(result.user.name)}
                    </div>
                    <div>
                      <div style={{ fontSize: 'var(--text-lg)', fontWeight: 800, color: 'var(--success-text)', fontFamily: 'var(--font-display)' }}>
                        {result.user.name}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--success-text)', opacity: 0.9, fontFamily: 'var(--font-mono)' }}>
                        Student ID: {result.user.student_id} • {result.user.department || 'General'}
                      </div>
                    </div>
                  </div>

                  <ConfidenceMeter score={result.confidence} size={64} strokeWidth={5} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(16, 185, 129, 0.25)', fontSize: '12px', color: 'var(--success-text)' }}>
                  <div>
                    <span style={{ opacity: 0.8 }}>Database Action: </span>
                    <strong>{result.message}</strong>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ opacity: 0.8 }}>Logged: </span>
                    <strong style={{ fontFamily: 'var(--font-mono)' }}>{new Date().toLocaleTimeString()}</strong>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ padding: '1.25rem 1.5rem', backgroundColor: 'var(--danger-subtle)', border: '1px solid var(--danger-border)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <UserX size={28} style={{ color: 'var(--danger)', flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, color: 'var(--danger-text)' }}>
                    Face Not Recognized
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--danger-text)', opacity: 0.9, marginTop: '0.15rem' }}>
                    {result.message}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
