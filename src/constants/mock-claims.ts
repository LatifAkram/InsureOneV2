import type { Claim } from '@/types/index.ts'

export const mockClaims: Claim[] = [
  {
    id: '1',
    claimNumber: 'CLM-2024-2847',
    type: 'Windshield Damage',
    description: 'Windshield crack damage from road debris',
    policyNumber: 'POL-2024-1847',
    filedDate: '2025-03-06',
    amount: 8500,
    status: 'Under Review',
    steps: [
      { label: 'Reported', status: 'completed' },
      { label: 'Review', status: 'active' },
      { label: 'Estimation', status: 'pending' },
      { label: 'Approved', status: 'pending' },
      { label: 'Paid', status: 'pending' },
    ],
    estimatedResolution: '2-3 business days',
  },
]
