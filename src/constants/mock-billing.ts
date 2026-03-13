import type { Payment, PaymentMethod } from '@/types/index.ts'

export const mockPayments: Payment[] = [
  {
    id: '1',
    amount: 2400,
    dueDate: '2025-04-01',
    policyNumber: 'POL-2024-1847',
    policyName: 'Auto Insurance',
    type: 'monthly',
    status: 'pending',
  },
]

export const mockPaymentMethods: PaymentMethod[] = [
  {
    id: '1',
    bankName: 'Chase Bank',
    cardType: 'credit',
    lastFourDigits: '4829',
    isDefault: true,
  },
]
