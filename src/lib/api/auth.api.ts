import { api } from '../api-client.ts'
import type { User, Agent } from '@/types/index.ts'

interface AuthResponse {
  user?: User
  agent?: Agent
  accessToken: string
  refreshToken: string
}

export const authApi = {
  register(data: {
    name: string
    email?: string
    username?: string
    phone?: string
    password: string
    address?: string
    city?: string
    state?: string
    zip?: string
    dateOfBirth?: string
  }): Promise<AuthResponse> {
    return api('/auth/register', { method: 'POST', body: JSON.stringify(data), skipAuth: true })
  },

  login(identifier: string, password: string): Promise<AuthResponse> {
    return api('/auth/login', { method: 'POST', body: JSON.stringify({ identifier, password }), skipAuth: true })
  },

  sendOTP(phone: string): Promise<{ message: string }> {
    return api('/auth/otp/send', { method: 'POST', body: JSON.stringify({ phone }), skipAuth: true })
  },

  verifyOTP(phone: string, code: string): Promise<AuthResponse> {
    return api('/auth/otp/verify', { method: 'POST', body: JSON.stringify({ phone, code }), skipAuth: true })
  },

  refresh(refreshToken: string): Promise<AuthResponse> {
    return api('/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }), skipAuth: true })
  },

  logout(): Promise<void> {
    return api('/auth/logout', { method: 'POST' })
  },

  getMe(): Promise<{ user: User }> {
    return api('/auth/me')
  },

  updateMe(data: Partial<Pick<User, 'name' | 'address' | 'city' | 'state' | 'zip' | 'dateOfBirth' | 'paperlessEnrolled'>>): Promise<{ user: User }> {
    return api('/auth/me', { method: 'PUT', body: JSON.stringify(data) })
  },

  agentRegister(data: {
    name: string
    email: string
    password: string
    licenseNumber?: string
    licenseState?: string
    region?: string
    agencyName?: string
    phone?: string
  }): Promise<AuthResponse> {
    return api('/auth/agent/register', { method: 'POST', body: JSON.stringify(data), skipAuth: true })
  },

  agentLogin(email: string, password: string): Promise<AuthResponse> {
    return api('/auth/agent/login', { method: 'POST', body: JSON.stringify({ email, password }), skipAuth: true })
  },

  agentGetMe(): Promise<{ agent: Agent }> {
    return api('/auth/agent/me')
  },
}
