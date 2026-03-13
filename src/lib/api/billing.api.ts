import { api } from '../api-client.ts'
import type { Payment, PaymentMethod, Invoice } from '@/types/index.ts'

export const billingApi = {
  getPayments(filters?: { status?: string; policyId?: string }): Promise<{ payments: Payment[] }> {
    const params = new URLSearchParams()
    if (filters?.status) params.set('status', filters.status)
    if (filters?.policyId) params.set('policyId', filters.policyId)
    const qs = params.toString()
    return api(`/billing/payments${qs ? `?${qs}` : ''}`)
  },

  getUpcomingPayments(): Promise<{ payments: Payment[] }> {
    return api('/billing/payments/upcoming')
  },

  makePayment(paymentId: string, paymentMethodId: string): Promise<{ payment: Payment }> {
    return api(`/billing/payments/${paymentId}/pay`, { method: 'POST', body: JSON.stringify({ paymentMethodId }) })
  },

  getPaymentMethods(): Promise<{ paymentMethods: PaymentMethod[] }> {
    return api('/billing/payment-methods')
  },

  addPaymentMethod(data: {
    type: string
    bankName: string
    lastFourDigits: string
    expiryMonth?: number
    expiryYear?: number
    nickname?: string
    isDefault?: boolean
    autoPayEnabled?: boolean
  }): Promise<{ paymentMethod: PaymentMethod }> {
    return api('/billing/payment-methods', { method: 'POST', body: JSON.stringify(data) })
  },

  updatePaymentMethod(id: string, data: { isDefault?: boolean; autoPayEnabled?: boolean; nickname?: string }): Promise<{ paymentMethod: PaymentMethod }> {
    return api(`/billing/payment-methods/${id}`, { method: 'PUT', body: JSON.stringify(data) })
  },

  deletePaymentMethod(id: string): Promise<void> {
    return api(`/billing/payment-methods/${id}`, { method: 'DELETE' })
  },

  getInvoices(): Promise<{ invoices: Invoice[] }> {
    return api('/billing/invoices')
  },

  getInvoiceDetail(id: string): Promise<{ invoice: Invoice }> {
    return api(`/billing/invoices/${id}`)
  },

  togglePaperless(enrolled: boolean): Promise<{ message: string }> {
    return api('/billing/paperless', { method: 'PUT', body: JSON.stringify({ enrolled }) })
  },
}
