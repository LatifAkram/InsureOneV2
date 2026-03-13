export interface Quote {
  id: string
  type: string
  status: 'draft' | 'pending' | 'ready' | 'converted' | 'expired'
  profileData?: Record<string, unknown>
  createdAt: string
  expiresAt?: string
  plans?: QuotePlan[]
}

export interface QuotePlan {
  id: string
  quoteId: string
  planName: 'Basic' | 'Standard' | 'Premium'
  premium: number
  premiumFrequency: string
  deductible: number
  coverageLimit: number
  features?: string[]
  recommended: boolean
}
