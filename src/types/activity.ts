export interface Activity {
  id: string
  entityType?: string
  entityId?: string
  title: string
  description?: string
  color: string
  createdAt: string
}

export interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  category: 'policy' | 'billing' | 'claim' | 'system'
  read: boolean
  actionUrl?: string
  createdAt: string
}

export interface DashboardSummary {
  activePolicies: number
  totalCoverage: number
  openClaims: number
  nextPayment: { amount: number; dueDate: string } | null
  totalPremium: number
}
