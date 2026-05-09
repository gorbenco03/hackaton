import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  withCredentials: true,
})

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('accessToken')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  r => r,
  async err => {
    if (err.response?.status === 401) {
      try {
        const res = await axios.post('/api/auth/refresh', {}, { baseURL: import.meta.env.VITE_API_URL, withCredentials: true })
        const { accessToken } = res.data
        localStorage.setItem('accessToken', accessToken)
        err.config.headers.Authorization = `Bearer ${accessToken}`
        return axios(err.config)
      } catch {
        localStorage.removeItem('accessToken')
        window.location.href = '/auth'
      }
    }
    return Promise.reject(err)
  }
)
