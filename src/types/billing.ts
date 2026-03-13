export interface Payment {
  id: string
  amount: number
  dueDate: string
  paidDate?: string
  policyId: string
  policyNumber?: string
  policyName?: string
  type: 'monthly' | 'quarterly' | 'annual' | 'one_time'
  status: 'paid' | 'pending' | 'overdue' | 'failed' | 'refunded'
  paymentMethodId?: string
  transactionRef?: string
}

export interface PaymentMethod {
  id: string
  type: 'credit' | 'debit' | 'ach' | 'digital_wallet'
  bankName: string
  lastFourDigits: string
  expiryMonth?: number
  expiryYear?: number
  isDefault: boolean
  autoPayEnabled: boolean
  nickname?: string
}

export interface Invoice {
  id: string
  policyId: string
  invoiceNumber: string
  amount: number
  tax: number
  total: number
  dueDate: string
  paidDate?: string
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
  items?: string
  createdAt: string
}
