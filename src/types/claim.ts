export type ClaimStepStatus = 'completed' | 'active' | 'pending'

export interface ClaimStep {
  label: string
  status: ClaimStepStatus
}

export interface Claim {
  id: string
  claimNumber: string
  type: string
  description: string
  policyNumber: string
  filedDate: string
  amount: number
  status: string
  steps: ClaimStep[]
  estimatedResolution?: string
}
