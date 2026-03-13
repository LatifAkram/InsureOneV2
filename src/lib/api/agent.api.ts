import { api } from '../api-client.ts'
import type { User, Policy, Claim, Payment, Invoice, Activity } from '@/types/index.ts'

interface AgentSummary {
  totalCustomers: number
  totalPolicies: number
  pendingClaims: number
  totalCommissions: number
}

interface CommissionSummary {
  totalEarned: number
  pendingThisMonth: number
  ytd: number
}

export const agentApi = {
  // Dashboard
  getSummary(): Promise<AgentSummary> {
    return api('/agent/dashboard/summary')
  },

  getCustomers(params?: { search?: string; page?: number; limit?: number }): Promise<{ customers: User[]; total: number }> {
    const qs = new URLSearchParams()
    if (params?.search) qs.set('search', params.search)
    if (params?.page) qs.set('page', String(params.page))
    if (params?.limit) qs.set('limit', String(params.limit))
    const s = qs.toString()
    return api(`/agent/dashboard/customers${s ? `?${s}` : ''}`)
  },

  getCustomerDetail(customerId: string): Promise<{ customer: User; policies: Policy[]; claims: Claim[]; payments: Payment[] }> {
    return api(`/agent/dashboard/customers/${customerId}`)
  },

  getActivities(limit = 20): Promise<{ activities: Activity[] }> {
    return api(`/agent/dashboard/activities?limit=${limit}`)
  },

  // Policies
  getPolicies(filters?: { userId?: string; type?: string; status?: string }): Promise<{ policies: Policy[] }> {
    const qs = new URLSearchParams()
    if (filters?.userId) qs.set('userId', filters.userId)
    if (filters?.type) qs.set('type', filters.type)
    if (filters?.status) qs.set('status', filters.status)
    const s = qs.toString()
    return api(`/agent/policies${s ? `?${s}` : ''}`)
  },

  getPolicyDetail(id: string): Promise<{ policy: Policy }> {
    return api(`/agent/policies/${id}`)
  },

  issuePolicy(data: {
    userId: string
    type: string
    displayName: string
    premium: number
    premiumFrequency?: string
    deductible?: number
    coverageLimit?: number
    validFrom: string
    validUntil: string
    autoRenew?: boolean
  }): Promise<{ policy: Policy }> {
    return api('/agent/policies', { method: 'POST', body: JSON.stringify(data) })
  },

  updatePolicy(id: string, data: Record<string, unknown>): Promise<{ policy: Policy }> {
    return api(`/agent/policies/${id}`, { method: 'PUT', body: JSON.stringify(data) })
  },

  handleEndorsement(policyId: string, endorsementId: string, status: 'approved' | 'rejected'): Promise<void> {
    return api(`/agent/policies/${policyId}/endorsements/${endorsementId}`, { method: 'PUT', body: JSON.stringify({ status }) })
  },

  // Claims
  getClaims(filters?: { status?: string; type?: string }): Promise<{ claims: Claim[] }> {
    const qs = new URLSearchParams()
    if (filters?.status) qs.set('status', filters.status)
    if (filters?.type) qs.set('type', filters.type)
    const s = qs.toString()
    return api(`/agent/claims${s ? `?${s}` : ''}`)
  },

  getClaimDetail(id: string): Promise<{ claim: Claim }> {
    return api(`/agent/claims/${id}`)
  },

  updateClaimStatus(id: string, status: string): Promise<void> {
    return api(`/agent/claims/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) })
  },

  assignAdjuster(id: string, adjusterName: string): Promise<void> {
    return api(`/agent/claims/${id}/assign`, { method: 'PUT', body: JSON.stringify({ adjusterName }) })
  },

  approveClaim(id: string, amountApproved: number): Promise<void> {
    return api(`/agent/claims/${id}/approve`, { method: 'PUT', body: JSON.stringify({ amountApproved }) })
  },

  denyClaim(id: string, reason: string): Promise<void> {
    return api(`/agent/claims/${id}/deny`, { method: 'PUT', body: JSON.stringify({ reason }) })
  },

  addClaimNote(id: string, content: string): Promise<void> {
    return api(`/agent/claims/${id}/notes`, { method: 'POST', body: JSON.stringify({ content }) })
  },

  setSettlement(id: string, data: { amountApproved: number; settlementMethod: string }): Promise<void> {
    return api(`/agent/claims/${id}/settlement`, { method: 'PUT', body: JSON.stringify(data) })
  },

  // Billing
  getCustomerPayments(customerId: string): Promise<{ payments: Payment[] }> {
    return api(`/agent/billing/customers/${customerId}/payments`)
  },

  getCustomerInvoices(customerId: string): Promise<{ invoices: Invoice[] }> {
    return api(`/agent/billing/customers/${customerId}/invoices`)
  },

  refundPayment(paymentId: string, reason?: string): Promise<void> {
    return api(`/agent/billing/payments/${paymentId}/refund`, { method: 'POST', body: JSON.stringify({ reason }) })
  },

  // Commissions
  getCommissions(): Promise<{ commissions: Array<{ month: string; amount: number }> }> {
    return api('/agent/commissions')
  },

  getCommissionSummary(): Promise<CommissionSummary> {
    return api('/agent/commissions/summary')
  },
}
