export interface User {
  id: string
  name: string
  email?: string
  phone?: string
  username?: string
  address?: string
  city?: string
  state?: string
  zip?: string
  dateOfBirth?: string
  ssnLastFour?: string
  avatarUrl?: string
  role: 'customer'
  emailVerified?: boolean
  phoneVerified?: boolean
  paperlessEnrolled?: boolean
  createdAt: string
  updatedAt: string
}

export interface Agent {
  id: string
  email: string
  name: string
  avatarUrl?: string
  licenseNumber?: string
  licenseState?: string
  region?: string
  agencyName?: string
  phone?: string
  commissionRate: number
  status: 'active' | 'inactive'
  createdAt: string
}
