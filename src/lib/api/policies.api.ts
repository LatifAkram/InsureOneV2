import { api } from '../api-client.ts'
import type { Policy, PolicyCoverage, PolicyDocument, Endorsement } from '@/types/index.ts'

export const policiesApi = {
  list(filters?: { type?: string; status?: string }): Promise<{ policies: Policy[] }> {
    const params = new URLSearchParams()
    if (filters?.type) params.set('type', filters.type)
    if (filters?.status) params.set('status', filters.status)
    const qs = params.toString()
    return api(`/policies${qs ? `?${qs}` : ''}`)
  },

  getDetail(id: string): Promise<{ policy: Policy }> {
    return api(`/policies/${id}`)
  },

  getCoverages(id: string): Promise<{ coverages: PolicyCoverage[] }> {
    return api(`/policies/${id}/coverages`)
  },

  getDocuments(id: string): Promise<{ documents: PolicyDocument[] }> {
    return api(`/policies/${id}/documents`)
  },

  uploadDocument(id: string, data: { type: string; filename: string; fileSize?: number }): Promise<{ document: PolicyDocument }> {
    return api(`/policies/${id}/documents`, { method: 'POST', body: JSON.stringify(data) })
  },

  getEndorsements(id: string): Promise<{ endorsements: Endorsement[] }> {
    return api(`/policies/${id}/endorsements`)
  },

  submitEndorsement(id: string, data: { type: string; description?: string; effectiveDate?: string }): Promise<{ endorsement: Endorsement }> {
    return api(`/policies/${id}/endorsements`, { method: 'POST', body: JSON.stringify(data) })
  },

  requestRenewal(id: string): Promise<{ endorsement: Endorsement }> {
    return api(`/policies/${id}/renew`, { method: 'POST' })
  },

  requestCancellation(id: string): Promise<{ endorsement: Endorsement }> {
    return api(`/policies/${id}/cancel`, { method: 'POST' })
  },

  requestReinstatement(id: string): Promise<{ endorsement: Endorsement }> {
    return api(`/policies/${id}/reinstate`, { method: 'POST' })
  },
}
