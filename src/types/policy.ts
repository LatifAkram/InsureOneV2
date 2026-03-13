export type PolicyType = 'auto' | 'health' | 'home' | 'travel' | 'life' | 'bike' | 'workers_comp'
export type PolicyStatus = 'active' | 'expired' | 'pending' | 'cancelled' | 'lapsed'

export interface Policy {
  id: string
  type: PolicyType
  displayName: string
  policyNumber: string
  status: PolicyStatus
  premium: number
  premiumFrequency: 'monthly' | 'quarterly' | 'yearly'
  deductible: number
  coverageLimit: number
  validFrom: string
  validUntil: string
  autoRenew: boolean
  icon: string
  agentId?: string
  coverages?: PolicyCoverage[]
  documents?: PolicyDocument[]
  endorsements?: Endorsement[]
}

export interface PolicyCoverage {
  id: string
  policyId: string
  name: string
  description?: string
  limitAmount: number
  deductibleAmount: number
  isIncluded: boolean
}

export interface PolicyDocument {
  id: string
  policyId: string
  type: 'declaration' | 'id_card' | 'booklet' | 'endorsement'
  filename: string
  fileSize: number
  uploadedAt: string
}

export type EndorsementType = 'add_coverage' | 'remove_coverage' | 'add_driver' | 'remove_driver' | 'add_vehicle' | 'modify' | 'cancel' | 'renew' | 'reinstate'

export interface Endorsement {
  id: string
  policyId: string
  requestedBy: string
  type: EndorsementType
  description?: string
  status: 'pending' | 'approved' | 'rejected'
  effectiveDate?: string
  createdAt: string
  resolvedAt?: string
  resolvedBy?: string
}
