import { create } from 'zustand'
import type { User, Agent } from '@/types/index.ts'
import { authApi } from '@/lib/api/auth.api.ts'
import { setTokens, clearTokens, getAccessToken } from '@/lib/api-client.ts'

type UserRole = 'customer' | 'agent'

interface AuthStore {
  isAuthenticated: boolean
  role: UserRole | null
  user: User | null
  agent: Agent | null
  loading: boolean
  error: string | null

  login: (identifier: string, password: string) => Promise<void>
  register: (data: {
    name: string
    email?: string
    username?: string
    phone?: string
    password: string
    address?: string
    city?: string
    state?: string
    zip?: string
  }) => Promise<void>
  sendOTP: (phone: string) => Promise<void>
  verifyOTP: (phone: string, code: string) => Promise<void>
  agentLogin: (email: string, password: string) => Promise<void>
  agentRegister: (data: {
    name: string
    email: string
    password: string
    licenseNumber?: string
    licenseState?: string
    region?: string
    agencyName?: string
    phone?: string
  }) => Promise<void>
  logout: () => void
  loadProfile: () => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  isAuthenticated: !!getAccessToken(),
  role: localStorage.getItem('userRole') as UserRole | null,
  user: null,
  agent: null,
  loading: false,
  error: null,

  login: async (identifier, password) => {
    set({ loading: true, error: null })
    try {
      const res = await authApi.login(identifier, password)
      setTokens(res.accessToken, res.refreshToken)
      localStorage.setItem('userRole', 'customer')
      set({ isAuthenticated: true, role: 'customer', user: res.user ?? null, loading: false })
    } catch (err) {
      set({ loading: false, error: (err as Error).message })
      throw err
    }
  },

  register: async (data) => {
    set({ loading: true, error: null })
    try {
      const res = await authApi.register(data)
      setTokens(res.accessToken, res.refreshToken)
      localStorage.setItem('userRole', 'customer')
      set({ isAuthenticated: true, role: 'customer', user: res.user ?? null, loading: false })
    } catch (err) {
      set({ loading: false, error: (err as Error).message })
      throw err
    }
  },

  sendOTP: async (phone) => {
    set({ loading: true, error: null })
    try {
      await authApi.sendOTP(phone)
      set({ loading: false })
    } catch (err) {
      set({ loading: false, error: (err as Error).message })
      throw err
    }
  },

  verifyOTP: async (phone, code) => {
    set({ loading: true, error: null })
    try {
      const res = await authApi.verifyOTP(phone, code)
      setTokens(res.accessToken, res.refreshToken)
      localStorage.setItem('userRole', 'customer')
      set({ isAuthenticated: true, role: 'customer', user: res.user ?? null, loading: false })
    } catch (err) {
      set({ loading: false, error: (err as Error).message })
      throw err
    }
  },

  agentLogin: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const res = await authApi.agentLogin(email, password)
      setTokens(res.accessToken, res.refreshToken)
      localStorage.setItem('userRole', 'agent')
      set({ isAuthenticated: true, role: 'agent', agent: res.agent ?? null, loading: false })
    } catch (err) {
      set({ loading: false, error: (err as Error).message })
      throw err
    }
  },

  agentRegister: async (data) => {
    set({ loading: true, error: null })
    try {
      const res = await authApi.agentRegister(data)
      setTokens(res.accessToken, res.refreshToken)
      localStorage.setItem('userRole', 'agent')
      set({ isAuthenticated: true, role: 'agent', agent: res.agent ?? null, loading: false })
    } catch (err) {
      set({ loading: false, error: (err as Error).message })
      throw err
    }
  },

  logout: () => {
    authApi.logout().catch(() => {})
    clearTokens()
    localStorage.removeItem('userRole')
    set({ isAuthenticated: false, role: null, user: null, agent: null })
  },

  loadProfile: async () => {
    const role = get().role
    if (!role || !getAccessToken()) return
    try {
      if (role === 'customer') {
        const { user } = await authApi.getMe()
        set({ user, isAuthenticated: true })
      } else {
        const { agent } = await authApi.agentGetMe()
        set({ agent, isAuthenticated: true })
      }
    } catch {
      get().logout()
    }
  },

  clearError: () => set({ error: null }),
}))
