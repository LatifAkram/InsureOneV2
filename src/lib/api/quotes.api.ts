import { api } from '../api-client.ts'
import type { Quote, QuotePlan, Policy } from '@/types/index.ts'

export const quotesApi = {
  list(): Promise<{ quotes: Quote[] }> {
    return api('/quotes')
  },

  startQuote(data: { type: string; profileData?: Record<string, unknown> }): Promise<{ quote: Quote }> {
    return api('/quotes', { method: 'POST', body: JSON.stringify(data) })
  },

  getDetail(id: string): Promise<{ quote: Quote; plans: QuotePlan[] }> {
    return api(`/quotes/${id}`)
  },

  convertToPolicy(quoteId: string, planId: string): Promise<{ policy: Policy }> {
    return api(`/quotes/${quoteId}/convert`, { method: 'POST', body: JSON.stringify({ planId }) })
  },
}
