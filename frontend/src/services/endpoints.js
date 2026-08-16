import api from './api'

export const healthAPI = {
  checkHealth: () => api.get('/health')
}

export const userAPI = {
  createUser: (userData) => 
    api.post('/users', userData),
  
  getUser: (userId) => 
    api.get(`/users/${userId}`),
  
  listUsers: (skip = 0, limit = 50) => 
    api.get('/users', { params: { skip, limit } }),
  
  updateUser: (userId, userData) => 
    api.put(`/users/${userId}`, userData),
  
  deleteUser: (userId) => 
    api.delete(`/users/${userId}`),
  
  searchUsers: (query, limit = 20) => 
    api.get('/users/search', { params: { q: query, limit } }),

  // Full composite enrollment (user creation + face embedding extraction)
  registerUser: async (formData) => {
    let name = formData.get('name')
    let student_id = formData.get('student_id')
    let email = formData.get('email') || null
    let department = formData.get('department') || null
    let face_image = formData.get('face_image')

    // Step 1: Create user record
    const userRes = await api.post('/users', {
      name,
      student_id,
      email,
      department
    })

    const userId = userRes.data?.id || userRes.id

    // Step 2: Register face embedding if image provided
    if (face_image && userId) {
      const faceForm = new FormData()
      faceForm.append('user_id', userId)
      faceForm.append('image', face_image)
      await api.post('/recognition/register', faceForm, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    }

    return userRes
  }
}

export const attendanceAPI = {
  markAttendance: (userId, matchScore = null) => 
    api.post('/attendance/mark', { 
      user_id: userId,
      match_score: matchScore,
      recognition_method: 'camera'
    }),
  
  markByImage: (imageFile) => {
    const formData = new FormData()
    formData.append('image', imageFile)
    return api.post('/attendance/mark-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  
  getTodayAttendance: () => 
    api.get('/attendance/today'),
  
  getHistory: (filters = {}) => 
    api.get('/attendance/history', { params: filters }),

  getAttendanceHistory: (limit = 100) => 
    api.get('/attendance/history', { params: { limit } }),
  
  getStats: () => 
    api.get('/attendance/stats'),
  
  exportCSV: (filters = {}) => 
    api.get('/attendance/export', { params: filters, responseType: 'blob' }),
}

export const recognitionAPI = {
  registerFace: (userId, imageFile) => {
    const formData = new FormData()
    formData.append('user_id', userId)
    formData.append('image', imageFile)
    return api.post('/recognition/register', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  
  identifyFace: (imageFile) => {
    const formData = new FormData()
    formData.append('image', imageFile)
    return api.post('/recognition/identify', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  
  validateFace: (imageFile) => {
    const formData = new FormData()
    formData.append('image', imageFile)
    return api.post('/recognition/validate', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

export const dashboardAPI = {
  getSummary: () => 
    api.get('/dashboard/summary'),
  
  getUsersCount: () => 
    api.get('/dashboard/users/count'),
  
  getFacesCount: () => 
    api.get('/dashboard/faces/count'),
  
  getTodayStats: () => 
    api.get('/dashboard/attendance/today'),
  
  getWeeklyStats: () => 
    api.get('/dashboard/attendance/weekly'),
  
  getRecentAttendance: (limit = 10) => 
    api.get('/dashboard/attendance/recent', { params: { limit } }),
  
  getUserStats: (userId) => 
    api.get(`/dashboard/users/${userId}/stats`),
}
