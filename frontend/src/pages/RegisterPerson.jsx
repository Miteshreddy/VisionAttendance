import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  UserPlus, 
  Camera, 
  UploadCloud, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  ScanFace,
  FileImage,
  Layers,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck
} from 'lucide-react'
import { userAPI } from '../services/endpoints'
import { useToast } from '../context/ToastContext'

export default function RegisterPerson() {
  const navigate = useNavigate()
  const { addToast } = useToast()
  
  const [currentStep, setCurrentStep] = useState(1) // 1: Details, 2: Biometrics, 3: Review/Complete
  
  const [formData, setFormData] = useState({
    name: '',
    student_id: '',
    email: '',
    department: 'Computer Science',
  })
  
  const [captureMode, setCaptureMode] = useState('camera') // 'camera' | 'upload'
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (currentStep === 2 && captureMode === 'camera') {
      startCamera()
    } else {
      stopCamera()
    }
    return () => stopCamera()
  }, [currentStep, captureMode])

  const startCamera = async () => {
    try {
      setCameraError(null)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraActive(true)
      }
    } catch (err) {
      setCameraError('Camera access denied or unavailable.')
      setCameraActive(false)
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop())
    }
    setCameraActive(false)
  }

  const handleCaptureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return
    
    const context = canvasRef.current.getContext('2d')
    canvasRef.current.width = videoRef.current.videoWidth || 640
    canvasRef.current.height = videoRef.current.videoHeight || 480
    context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height)
    
    canvasRef.current.toBlob((blob) => {
      if (!blob) return
      const file = new File([blob], 'snapshot.jpg', { type: 'image/jpeg' })
      setImageFile(file)
      setPreview(URL.createObjectURL(file))
      stopCamera()
    }, 'image/jpeg', 0.92)
  }

  const handleRetake = () => {
    setImageFile(null)
    setPreview(null)
    if (captureMode === 'camera') {
      startCamera()
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file.')
        return
      }
      setImageFile(file)
      setPreview(URL.createObjectURL(file))
      setError(null)
    }
  }

  const handleSubmit = async (e) => {
    if (e) e.preventDefault()
    
    if (!formData.name.trim() || !formData.student_id.trim()) {
      setError('Please provide full name and student ID.')
      setCurrentStep(1)
      return
    }

    if (!imageFile) {
      setError('Please capture or upload a face photo to generate 512-dim embeddings.')
      setCurrentStep(2)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const payload = new FormData()
      payload.append('name', formData.name.trim())
      payload.append('student_id', formData.student_id.trim().toUpperCase())
      payload.append('email', formData.email.trim())
      payload.append('department', formData.department)
      payload.append('face_image', imageFile)

      const res = await userAPI.registerUser(payload)
      setSuccess(true)
      setCurrentStep(3)
      addToast(`Enrolled ${formData.name} successfully!`, 'success', 4500, 'Profile Registered')
    } catch (err) {
      setError(err.message || 'Failed to enroll person. Ensure face is clearly visible without obstructions.')
      addToast(err.message || 'Registration failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto' }}>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-info">
          <h1 className="page-title">Register Person</h1>
          <p className="page-subtitle">
            Enroll a new profile and extract 512-dimensional facial biometric embeddings.
          </p>
        </div>
      </div>

      {/* 3-Step Wizard Progress Bar */}
      <div className="panel" style={{ marginBottom: '1.75rem', padding: '1rem 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
          
          {/* Step 1 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', zIndex: 2 }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: currentStep >= 1 ? 'var(--primary)' : 'var(--bg-surface-secondary)',
              color: currentStep >= 1 ? '#FFFFFF' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '12px',
              border: `2px solid ${currentStep >= 1 ? 'var(--primary)' : 'var(--border-medium)'}`
            }}>
              {currentStep > 1 ? <CheckCircle2 size={16} /> : '01'}
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: currentStep >= 1 ? 'var(--text-primary)' : 'var(--text-muted)' }}>Profile Information</div>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Name & ID</div>
            </div>
          </div>

          <div style={{ flex: 1, height: '2px', backgroundColor: currentStep >= 2 ? 'var(--primary)' : 'var(--border-subtle)', margin: '0 1rem' }} />

          {/* Step 2 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', zIndex: 2 }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: currentStep >= 2 ? 'var(--primary)' : 'var(--bg-surface-secondary)',
              color: currentStep >= 2 ? '#FFFFFF' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '12px',
              border: `2px solid ${currentStep >= 2 ? 'var(--primary)' : 'var(--border-medium)'}`
            }}>
              {currentStep > 2 || success ? <CheckCircle2 size={16} /> : '02'}
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: currentStep >= 2 ? 'var(--text-primary)' : 'var(--text-muted)' }}>Face Biometrics</div>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Webcam / Upload</div>
            </div>
          </div>

          <div style={{ flex: 1, height: '2px', backgroundColor: success ? 'var(--primary)' : 'var(--border-subtle)', margin: '0 1rem' }} />

          {/* Step 3 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', zIndex: 2 }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: success ? 'var(--success)' : 'var(--bg-surface-secondary)',
              color: success ? '#FFFFFF' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '12px',
              border: `2px solid ${success ? 'var(--success)' : 'var(--border-medium)'}`
            }}>
              {success ? <CheckCircle2 size={16} /> : '03'}
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: success ? 'var(--text-primary)' : 'var(--text-muted)' }}>Complete</div>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Vector Saved</div>
            </div>
          </div>

        </div>
      </div>

      {error && (
        <div className="ent-alert alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Success View */}
      {success ? (
        <div className="panel" style={{ padding: '3.5rem 2rem', textAlign: 'center', animation: 'pageFadeIn 0.3s var(--ease-spring)' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--success-subtle)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem', boxShadow: '0 4px 16px var(--success-glow)' }}>
            <CheckCircle2 size={32} />
          </div>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.4rem', fontFamily: 'var(--font-display)' }}>
            Biometric Enrollment Completed
          </h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', maxWidth: '440px', margin: '0 auto 1.75rem', lineHeight: 1.5 }}>
            <strong>{formData.name}</strong> ({formData.student_id}) is now registered. The 512-dimensional facial embedding vector has been saved in SQLite.
          </p>
          <div style={{ display: 'flex', gap: '0.875rem', justifyContent: 'center' }}>
            <button 
              onClick={() => {
                setSuccess(false)
                setCurrentStep(1)
                setFormData({ name: '', student_id: '', email: '', department: 'Computer Science' })
                setImageFile(null)
                setPreview(null)
              }}
              className="btn btn-secondary"
            >
              <UserPlus size={14} />
              <span>Enroll Another Person</span>
            </button>
            <button onClick={() => navigate('/users')} className="btn btn-primary">
              <span>View People Directory</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: '1.5rem', alignItems: 'start' }}>
          
          {/* Left Column: Form Fields */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">01 / Profile Information</div>
            </div>

            <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
              <div className="form-field">
                <label className="field-label">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mitesh Reddy"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="ent-input"
                />
              </div>

              <div className="form-field">
                <label className="field-label">Student ID / Badge Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS2026042"
                  value={formData.student_id}
                  onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                  className="ent-input"
                  style={{ textTransform: 'uppercase' }}
                />
              </div>

              <div className="form-field">
                <label className="field-label">
                  Email Address <span className="field-optional">(Optional)</span>
                </label>
                <input
                  type="email"
                  placeholder="e.g. mitesh@university.edu"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="ent-input"
                />
              </div>

              <div className="form-field">
                <label className="field-label">Department</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="ent-select"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="General">General</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Column: Face Biometric Capture */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">02 / Face Biometric</div>
              
              {/* Switch between Live Camera / File Upload */}
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                <button
                  type="button"
                  onClick={() => { setCaptureMode('camera'); setPreview(null); setImageFile(null); }}
                  className={`btn btn-sm ${captureMode === 'camera' ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ padding: '0.25rem 0.5rem', fontSize: '11px' }}
                >
                  <Camera size={11} />
                  <span>Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setCaptureMode('upload'); setPreview(null); setImageFile(null); }}
                  className={`btn btn-sm ${captureMode === 'upload' ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ padding: '0.25rem 0.5rem', fontSize: '11px' }}
                >
                  <UploadCloud size={11} />
                  <span>Upload</span>
                </button>
              </div>
            </div>

            <div className="panel-body">
              {preview ? (
                <div style={{ textAlign: 'center' }}>
                  <img
                    src={preview}
                    alt="Captured Face"
                    style={{
                      width: '100%',
                      maxHeight: '230px',
                      objectFit: 'contain',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: '#0F172A'
                    }}
                  />
                  <div style={{ marginTop: '0.875rem' }}>
                    <button type="button" onClick={handleRetake} className="btn btn-secondary btn-sm">
                      <span>Retake Face Photo</span>
                    </button>
                  </div>
                </div>
              ) : captureMode === 'camera' ? (
                <div>
                  <div style={{ position: 'relative', width: '100%', height: '230px', backgroundColor: '#0B0F19', borderRadius: 'var(--radius-md)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {cameraError ? (
                      <div style={{ textAlign: 'center', padding: '1rem', color: '#94A3B8' }}>
                        <AlertCircle size={26} style={{ color: 'var(--danger)', margin: '0 auto 0.35rem' }} />
                        <div style={{ fontSize: '12px' }}>{cameraError}</div>
                      </div>
                    ) : (
                      <>
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                        />
                        {/* Oval Face Positioning Guides */}
                        <div style={{ position: 'absolute', width: '130px', height: '160px', border: '2px dashed rgba(255,255,255,0.7)', borderRadius: 'var(--radius-full)', pointerEvents: 'none' }} />
                      </>
                    )}
                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                  </div>

                  <div style={{ marginTop: '0.875rem', textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={handleCaptureSnapshot}
                      disabled={!cameraActive}
                      className="btn btn-primary btn-sm"
                      style={{ width: '100%' }}
                    >
                      <Camera size={13} />
                      <span>Capture Face Snapshot</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleFileUpload}
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      border: '2px dashed var(--border-medium)',
                      backgroundColor: 'var(--bg-surface-secondary)',
                      borderRadius: 'var(--radius-md)',
                      padding: '2.5rem 1rem',
                      textAlign: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <UploadCloud size={30} style={{ color: 'var(--primary)', margin: '0 auto 0.625rem' }} />
                    <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>Choose a face photo</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>JPG, PNG or WebP</div>
                  </div>
                </div>
              )}

              <div style={{ marginTop: '0.875rem', fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                Ensure the person is facing the camera under good lighting without tinted glasses or masks.
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Form Action Row */}
      {!success && (
        <div style={{ marginTop: '1.75rem', display: 'flex', justifyContent: 'flex-end', gap: '0.875rem' }}>
          <button
            type="button"
            onClick={() => navigate('/users')}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || !imageFile || !formData.name || !formData.student_id}
            className="btn btn-primary btn-lg"
          >
            {loading ? (
              <>
                <RefreshCw size={15} className="animate-spin" />
                <span>Extracting 512-Dim Vectors...</span>
              </>
            ) : (
              <>
                <UserPlus size={15} />
                <span>Enroll Person & Save Embeddings</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}
