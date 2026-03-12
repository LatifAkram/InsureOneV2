export interface Payment {
  id: string
  amount: number
  dueDate: string
  policyNumber: string
  policyName: string
  type: 'monthly' | 'quarterly' | 'annual'
  status: 'paid' | 'pending' | 'overdue'
}

export interface PaymentMethod {
  id: string
  bankName: string
  cardType: 'credit' | 'debit'
  lastFourDigits: string
  isDefault: boolean
}
