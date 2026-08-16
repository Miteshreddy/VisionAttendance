import axios from 'axios'

const API_BASE_URL = import.meta.env?.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add response interceptor for error handling
api.interceptors.response.use(
  response => response.data,
  error => {
    const message = error.response?.data?.message || error.message
    return Promise.reject(new Error(message))
  }
)

export default api
