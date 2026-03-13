export type ClaimStepStatus = 'completed' | 'active' | 'pending'
export type ClaimStatus = 'reported' | 'review' | 'estimation' | 'approved' | 'denied' | 'paid' | 'closed'

export interface ClaimStep {
  id: string
  claimId: string
  label: string
  status: ClaimStepStatus
  completedAt?: string
  sortOrder: number
}

export interface ClaimDocument {
  id: string
  claimId: string
  type: 'photo' | 'video' | 'police_report' | 'estimate' | 'receipt' | 'other'
  filename: string
  fileType?: string
  fileSize: number
  uploadedAt: string
}

export interface ClaimNote {
  id: string
  claimId: string
  authorType: 'customer' | 'agent' | 'adjuster'
  authorId: string
  content: string
  createdAt: string
}

export interface Claim {
  id: string
  claimNumber: string
  type: string
  description: string
  policyId: string
  policyNumber?: string
  filedDate: string
  incidentDate?: string
  incidentLocation?: string
  amountClaimed: number
  amountApproved?: number
  status: ClaimStatus
  estimatedResolution?: string
  assignedAgentId?: string
  adjusterName?: string
  repairShop?: string
  rentalCoverage?: string
  settlementMethod?: string
  steps: ClaimStep[]
  documents?: ClaimDocument[]
  notes?: ClaimNote[]
}
