import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '../lib/api'

interface User { id: string; email: string; name: string; username: string; bio?: string; avatarUrl?: string; latitude?: number; longitude?: number; city?: string }
interface AuthStore {
  user: User | null
  isAuthenticated: boolean
  accessToken: string | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string, username: string) => Promise<void>
  logout: () => Promise<void>
  setUser: (u: User) => void
  setToken: (t: string) => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      accessToken: null,
      login: async (email, password) => {
        const { data } = await api.post('/api/auth/login', { email, password })
        localStorage.setItem('accessToken', data.accessToken)
        set({ user: data.user, isAuthenticated: true, accessToken: data.accessToken })
      },
      register: async (email, password, name, username) => {
        const { data } = await api.post('/api/auth/register', { email, password, name, username })
        localStorage.setItem('accessToken', data.accessToken)
        set({ user: data.user, isAuthenticated: true, accessToken: data.accessToken })
      },
      logout: async () => {
        await api.post('/api/auth/logout')
        localStorage.removeItem('accessToken')
        set({ user: null, isAuthenticated: false, accessToken: null })
      },
      setUser: (user) => set({ user }),
      setToken: (accessToken) => set({ accessToken }),
    }),
    { name: 'auth-store', partialize: s => ({ user: s.user, isAuthenticated: s.isAuthenticated, accessToken: s.accessToken }) }
  )
)
