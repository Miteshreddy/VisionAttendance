import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Users, 
  Search, 
  UserPlus, 
  RefreshCw, 
  CheckCircle2, 
  ScanFace,
  AlertCircle,
  Filter,
  UserCheck,
  Calendar,
  Layers,
  Sparkles,
  ExternalLink
} from 'lucide-react'
import { userAPI, dashboardAPI } from '../services/endpoints'
import Drawer from '../components/Drawer'
import { useToast } from '../context/ToastContext'

export default function People() {
  const { addToast } = useToast()
  
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('ALL')
  const [error, setError] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)
  const [userStats, setUserStats] = useState(null)
  const [loadingStats, setLoadingStats] = useState(false)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const res = await userAPI.listUsers(0, 100)
      setUsers(res.data || [])
      setError(null)
    } catch (err) {
      setError(err.message || 'Failed to fetch registered people')
      addToast('Failed to load people directory', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (e) => {
    const query = e.target.value
    setSearch(query)
    
    if (!query.trim()) {
      fetchUsers()
      return
    }

    try {
      const res = await userAPI.searchUsers(query)
      setUsers(res.data || [])
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSelectUser = async (user) => {
    setSelectedUser(user)
    setUserStats(null)
    try {
      setLoadingStats(true)
      const res = await dashboardAPI.getUserStats(user.id)
      if (res.data) {
        setUserStats(res.data)
      }
    } catch (err) {
      console.log('User stats not available yet')
    } finally {
      setLoadingStats(false)
    }
  }

  const getInitials = (name) => {
    if (!name) return '?'
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
  }

  const departments = ['ALL', ...new Set(users.map(u => u.department).filter(Boolean))]

  const filteredUsers = users.filter(u => {
    if (deptFilter !== 'ALL' && u.department !== deptFilter) return false
    return true
  })

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-info">
          <h1 className="page-title">People Directory</h1>
          <p className="page-subtitle">
            Manage enrolled attendee profiles, biometric embeddings, and department affiliations.
          </p>
        </div>

        <div className="page-actions">
          <Link to="/register" className="btn btn-primary btn-sm">
            <UserPlus size={14} />
            <span>Register Person</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="ent-alert alert-error">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="panel" style={{ marginBottom: '1.5rem', padding: '0.875rem 1.35rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.875rem' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', flex: 1 }}>
            <div className="search-field">
              <Search size={15} style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search name, student ID or email..."
                value={search}
                onChange={handleSearch}
              />
            </div>

            {departments.length > 2 && (
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="ent-select"
                style={{ width: 'auto', padding: '0.45rem 0.85rem', fontSize: '12px' }}
              >
                {departments.map(dept => (
                  <option key={dept} value={dept}>
                    {dept === 'ALL' ? 'All Departments' : dept}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '12px', color: 'var(--text-muted)' }}>
            <span><strong>{filteredUsers.length}</strong> registered profiles</span>
            <button onClick={fetchUsers} className="btn btn-ghost btn-sm" title="Refresh Directory">
              <RefreshCw size={13} />
            </button>
          </div>

        </div>
      </div>

      {/* People Data Table */}
      <div className="table-wrap">
        {loading ? (
          <div style={{ padding: '3.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading people directory...
          </div>
        ) : filteredUsers.length > 0 ? (
          <table className="ent-table">
            <thead>
              <tr>
                <th>Person</th>
                <th>Student ID</th>
                <th>Email</th>
                <th>Department</th>
                <th>Biometrics</th>
                <th>Account</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} onClick={() => handleSelectUser(user)}>
                  <td>
                    <div className="person-cell">
                      <div className="person-avatar">{getInitials(user.name)}</div>
                      <div className="person-name">{user.name}</div>
                    </div>
                  </td>
                  <td>
                    <span className="code-badge">{user.student_id}</span>
                  </td>
                  <td>
                    <span style={{ color: user.email ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
                      {user.email || '—'}
                    </span>
                  </td>
                  <td>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {user.department || 'General'}
                    </span>
                  </td>
                  <td>
                    <span className="pill pill-success" title="DeepFace FaceNet512 512-dim embedding enrolled">
                      <ScanFace size={11} />
                      Enrolled (512D)
                    </span>
                  </td>
                  <td>
                    <span className={`pill ${user.is_active ? 'pill-success' : 'pill-neutral'}`}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-box">
            <div className="empty-icon">
              <Users size={22} />
            </div>
            <div className="empty-title">No registered people found</div>
            <div className="empty-desc">
              {search ? 'No profiles matched your search parameters.' : 'Enroll a person to start recognizing faces and logging attendance records.'}
            </div>
            <Link to="/register" className="btn btn-primary btn-sm">
              <UserPlus size={14} />
              <span>Register Person</span>
            </Link>
          </div>
        )}
      </div>

      {/* Slide-over Profile Drawer */}
      <Drawer
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        title="Person Profile"
        subtitle={selectedUser ? `User ID: #${selectedUser.id}` : ''}
        badge={<span className="pill pill-success">Enrolled</span>}
        footer={
          <div style={{ display: 'flex', gap: '0.75rem', width: '100%' }}>
            <Link 
              to="/history" 
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
            >
              <Calendar size={13} />
              <span>View Attendance</span>
            </Link>
            <Link 
              to="/camera" 
              className="btn btn-primary btn-sm"
              style={{ flex: 1 }}
            >
              <UserCheck size={13} />
              <span>Mark Attendance</span>
            </Link>
          </div>
        }
      >
        {selectedUser && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem', backgroundColor: 'var(--bg-surface-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
              <div className="person-avatar" style={{ width: '50px', height: '50px', fontSize: '18px' }}>
                {getInitials(selectedUser.name)}
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 'var(--text-base)', color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
                  {selectedUser.name}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', marginTop: '0.1rem' }}>
                  {selectedUser.student_id} • {selectedUser.department || 'General'}
                </div>
              </div>
            </div>

            {/* Attendance Analytics for this Person */}
            {userStats && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div style={{ padding: '0.875rem', backgroundColor: 'var(--bg-surface-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                  <div style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700 }}>Total Present</div>
                  <div style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: 'var(--success)', marginTop: '0.2rem' }}>
                    {userStats.total_present || 0}
                  </div>
                </div>
                <div style={{ padding: '0.875rem', backgroundColor: 'var(--bg-surface-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                  <div style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700 }}>This Month</div>
                  <div style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: 'var(--primary)', marginTop: '0.2rem' }}>
                    {userStats.this_month || 0}
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.6rem', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Email</span>
                <span style={{ fontWeight: 500 }}>{selectedUser.email || 'None registered'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.6rem', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Department</span>
                <span style={{ fontWeight: 600 }}>{selectedUser.department || 'General'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.6rem', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Biometrics</span>
                <span className="pill pill-success">FaceNet512 Vector Saved</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.6rem', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Account Status</span>
                <span className={`pill ${selectedUser.is_active ? 'pill-success' : 'pill-neutral'}`}>
                  {selectedUser.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Registration Date</span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                  {selectedUser.created_at ? new Date(selectedUser.created_at).toLocaleDateString() : 'Active'}
                </span>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  )
}
