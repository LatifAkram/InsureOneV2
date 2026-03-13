import { api } from '../api-client.ts'
import type { Claim, ClaimDocument, ClaimNote } from '@/types/index.ts'

export const claimsApi = {
  list(filters?: { status?: string; policyId?: string }): Promise<{ claims: Claim[] }> {
    const params = new URLSearchParams()
    if (filters?.status) params.set('status', filters.status)
    if (filters?.policyId) params.set('policyId', filters.policyId)
    const qs = params.toString()
    return api(`/claims${qs ? `?${qs}` : ''}`)
  },

  getDetail(id: string): Promise<{ claim: Claim }> {
    return api(`/claims/${id}`)
  },

  fileClaim(data: {
    policyId: string
    type: string
    description: string
    incidentDate: string
    incidentLocation?: string
    amountClaimed?: number
  }): Promise<{ claim: Claim }> {
    return api('/claims', { method: 'POST', body: JSON.stringify(data) })
  },

  uploadDocument(id: string, data: { type: string; filename: string; fileType?: string; fileSize?: number }): Promise<{ document: ClaimDocument }> {
    return api(`/claims/${id}/documents`, { method: 'POST', body: JSON.stringify(data) })
  },

  addNote(id: string, content: string): Promise<{ note: ClaimNote }> {
    return api(`/claims/${id}/notes`, { method: 'POST', body: JSON.stringify({ content }) })
  },

  acceptSettlement(id: string): Promise<{ claim: Claim }> {
    return api(`/claims/${id}/accept-settlement`, { method: 'POST' })
  },

  rejectSettlement(id: string): Promise<{ claim: Claim }> {
    return api(`/claims/${id}/reject-settlement`, { method: 'POST' })
  },
}
