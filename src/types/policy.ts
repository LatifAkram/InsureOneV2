export type PolicyType = 'auto' | 'health' | 'home' | 'travel' | 'life' | 'bike'
export type PolicyStatus = 'active' | 'expired' | 'pending' | 'cancelled'

export interface Policy {
  id: string
  type: PolicyType
  displayName: string
  policyNumber: string
  status: PolicyStatus
  premium: number
  premiumFrequency: 'monthly' | 'yearly'
  validFrom: string
  validUntil: string
  icon: string
}
