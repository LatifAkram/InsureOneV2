import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Button from '@/components/ui/Button.tsx'
import Spinner from '@/components/ui/Spinner.tsx'
import { claimsApi } from '@/lib/api/claims.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { useNotificationStore } from '@/stores/notification.store.ts'
import { cn } from '@/lib/cn.ts'
import type { Claim, ClaimStatus } from '@/types/index.ts'

interface ClaimDetailViewProps {
  claimId: string
  onBack: () => void
}

const statusBadge: Record<ClaimStatus, 'success' | 'warning' | 'info' | 'error' | 'neutral'> = {
  reported: 'info',
  review: 'warning',
  estimation: 'warning',
  approved: 'success',
  denied: 'error',
  paid: 'success',
  closed: 'neutral',
}

export default function ClaimDetailView({ claimId, onBack }: ClaimDetailViewProps) {
  const addNotification = useNotificationStore((s) => s.addNotification)

  const [claim, setClaim] = useState<Claim | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [noteText, setNoteText] = useState('')
  const [addingNote, setAddingNote] = useState(false)
  const [settlementLoading, setSettlementLoading] = useState<string | null>(null)

  const fetchClaim = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await claimsApi.getDetail(claimId)
      setClaim(res.claim)
    } catch (err) {
      setError((err as Error).message || 'Failed to load claim details')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchClaim()
  }, [claimId])

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!noteText.trim()) return
    try {
      setAddingNote(true)
      await claimsApi.addNote(claimId, noteText.trim())
      setNoteText('')
      addNotification('Note added successfully.')
      await fetchClaim()
    } catch (err) {
      addNotification(`Failed to add note: ${(err as Error).message}`)
    } finally {
      setAddingNote(false)
    }
  }

  const handleAcceptSettlement = async () => {
    try {
      setSettlementLoading('accept')
      await claimsApi.acceptSettlement(claimId)
      addNotification('Settlement accepted!')
      await fetchClaim()
    } catch (err) {
      addNotification(`Failed: ${(err as Error).message}`)
    } finally {
      setSettlementLoading(null)
    }
  }

  const handleRejectSettlement = async () => {
    try {
      setSettlementLoading('reject')
      await claimsApi.rejectSettlement(claimId)
      addNotification('Settlement rejected.')
      await fetchClaim()
    } catch (err) {
      addNotification(`Failed: ${(err as Error).message}`)
    } finally {
      setSettlementLoading(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="md" className="text-purple-600" />
      </div>
    )
  }

  if (error || !claim) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 font-medium">{error || 'Claim not found'}</p>
        <button onClick={onBack} className="mt-4 text-sm font-semibold text-purple-600">
          Back to Claims
        </button>
      </div>
    )
  }

  const canSettle = claim.status === 'approved' || claim.status === 'estimation'

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-text-muted hover:text-text-main mb-6"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M19 12H5" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Back to Claims
      </button>

      {/* Header */}
      <Card className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="font-display text-xl md:text-2xl font-bold">{claim.claimNumber}</h1>
              <Badge variant={statusBadge[claim.status] || 'neutral'}>
                {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
              </Badge>
            </div>
            <p className="text-sm text-text-muted">
              {claim.type} &bull; Filed {formatDate(claim.filedDate)}
              {claim.policyNumber && <> &bull; Policy {claim.policyNumber}</>}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-text-muted">Amount Claimed</p>
            <p className="text-2xl font-display font-bold font-mono">
              {formatCurrency(claim.amountClaimed / 100)}
            </p>
            {claim.amountApproved != null && claim.amountApproved > 0 && (
              <p className="text-sm text-green-600 font-mono mt-1">
                Approved: {formatCurrency(claim.amountApproved / 100)}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100">
          {claim.incidentDate && (
            <div>
              <p className="text-xs text-text-muted uppercase font-semibold">Incident Date</p>
              <p className="text-sm font-semibold mt-1">{formatDate(claim.incidentDate)}</p>
            </div>
          )}
          {claim.incidentLocation && (
            <div>
              <p className="text-xs text-text-muted uppercase font-semibold">Location</p>
              <p className="text-sm font-semibold mt-1">{claim.incidentLocation}</p>
            </div>
          )}
          {claim.adjusterName && (
            <div>
              <p className="text-xs text-text-muted uppercase font-semibold">Adjuster</p>
              <p className="text-sm font-semibold mt-1">{claim.adjusterName}</p>
            </div>
          )}
          {claim.estimatedResolution && (
            <div>
              <p className="text-xs text-text-muted uppercase font-semibold">Est. Resolution</p>
              <p className="text-sm font-semibold mt-1">{claim.estimatedResolution}</p>
            </div>
          )}
        </div>

        {claim.description && (
          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-xs text-text-muted uppercase font-semibold mb-2">Description</p>
            <p className="text-sm">{claim.description}</p>
          </div>
        )}

        {/* Settlement actions */}
        {canSettle && (
          <div className="flex gap-3 mt-6 pt-6 border-t border-gray-100">
            <Button
              size="sm"
              onClick={handleAcceptSettlement}
              loading={settlementLoading === 'accept'}
            >
              Accept Settlement
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleRejectSettlement}
              loading={settlementLoading === 'reject'}
              className="!text-red-500 hover:!bg-red-50"
            >
              Reject Settlement
            </Button>
          </div>
        )}
      </Card>

      {/* Timeline */}
      {claim.steps && claim.steps.length > 0 && (
        <Card className="mb-6">
          <h3 className="font-display font-bold mb-6">Claim Timeline</h3>
          <div className="flex items-center justify-between overflow-x-auto pb-2">
            {claim.steps.map((step, i) => (
              <div key={step.id || i} className="flex items-center">
                <div className="flex flex-col items-center min-w-[80px]">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all',
                      step.status === 'completed' && 'bg-green-500 text-white',
                      step.status === 'active' && 'bg-blue-500 text-white shadow-lg shadow-blue-500/30 animate-pulse',
                      step.status === 'pending' && 'bg-gray-100 text-text-light'
                    )}
                  >
                    {step.status === 'completed' ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </div>
                  <span
                    className={cn(
                      'text-xs font-medium mt-2',
                      step.status === 'pending' ? 'text-text-light' : 'text-text-main'
                    )}
                  >
                    {step.label}
                  </span>
                  {step.completedAt && (
                    <span className="text-[10px] text-text-muted">{formatDate(step.completedAt)}</span>
                  )}
                </div>
                {i < claim.steps.length - 1 && (
                  <div
                    className={cn(
                      'flex-1 h-0.5 mx-2 min-w-[30px]',
                      step.status === 'completed' ? 'bg-green-500' : 'bg-gray-200'
                    )}
                  />
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Documents */}
        <Card>
          <h3 className="font-display font-bold mb-4">Documents</h3>
          {(!claim.documents || claim.documents.length === 0) ? (
            <p className="text-sm text-text-muted">No documents attached.</p>
          ) : (
            <div className="space-y-3">
              {claim.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{doc.filename}</p>
                    <p className="text-xs text-text-muted capitalize">
                      {doc.type.replace('_', ' ')} &bull; {formatDate(doc.uploadedAt)}
                    </p>
                  </div>
                  <span className="text-xs text-text-muted">
                    {(doc.fileSize / 1024).toFixed(0)} KB
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Notes */}
        <Card>
          <h3 className="font-display font-bold mb-4">Notes</h3>
          {(!claim.notes || claim.notes.length === 0) ? (
            <p className="text-sm text-text-muted mb-4">No notes yet.</p>
          ) : (
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
              {claim.notes.map((note) => (
                <div key={note.id} className="p-3 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold capitalize">{note.authorType}</span>
                    <span className="text-xs text-text-muted">{formatDate(note.createdAt)}</span>
                  </div>
                  <p className="text-sm">{note.content}</p>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleAddNote} className="flex gap-2">
            <input
              type="text"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add a note..."
              className="flex-1 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all placeholder:text-text-light"
            />
            <Button type="submit" size="sm" loading={addingNote} disabled={!noteText.trim()}>
              Add
            </Button>
          </form>
        </Card>
      </div>

      {/* Extra details */}
      {(claim.repairShop || claim.rentalCoverage || claim.settlementMethod) && (
        <Card>
          <h3 className="font-display font-bold mb-4">Additional Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {claim.repairShop && (
              <div>
                <p className="text-xs text-text-muted uppercase font-semibold">Repair Shop</p>
                <p className="text-sm font-semibold mt-1">{claim.repairShop}</p>
              </div>
            )}
            {claim.rentalCoverage && (
              <div>
                <p className="text-xs text-text-muted uppercase font-semibold">Rental Coverage</p>
                <p className="text-sm font-semibold mt-1">{claim.rentalCoverage}</p>
              </div>
            )}
            {claim.settlementMethod && (
              <div>
                <p className="text-xs text-text-muted uppercase font-semibold">Settlement Method</p>
                <p className="text-sm font-semibold mt-1">{claim.settlementMethod}</p>
              </div>
            )}
          </div>
        </Card>
      )}
    </motion.div>
  )
}
