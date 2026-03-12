import { create } from 'zustand'
import type { User } from '@/types/index.ts'
import { mockUser } from '@/constants/index.ts'

interface AuthStore {
  isAuthenticated: boolean
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  isAuthenticated: false,
  user: null,
  login: async () => {
    await new Promise((resolve) => setTimeout(resolve, 1500))
    set({ isAuthenticated: true, user: mockUser })
  },
  logout: () => {
    set({ isAuthenticated: false, user: null })
  },
}))
