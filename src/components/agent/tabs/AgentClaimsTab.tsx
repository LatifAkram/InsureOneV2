import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Button from '@/components/ui/Button.tsx'
import Input from '@/components/ui/Input.tsx'
import Textarea from '@/components/ui/Textarea.tsx'
import Select from '@/components/ui/Select.tsx'
import { agentApi } from '@/lib/api/agent.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { cn } from '@/lib/cn.ts'
import type { Claim, ClaimNote, ClaimStep, ClaimDocument } from '@/types/index.ts'

const Spinner = () => (
  <div className="flex items-center justify-center py-12">
    <span className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
  </div>
)

const claimStatusVariant = (status: string): 'success' | 'warning' | 'neutral' | 'info' => {
  switch (status) {
    case 'reported': return 'warning'
    case 'review': case 'estimation': return 'info'
    case 'approved': case 'paid': return 'success'
    case 'denied': case 'closed': return 'neutral'
    default: return 'neutral'
  }
}

const filterTabs = [
  { id: '', label: 'All' },
  { id: 'reported', label: 'Reported' },
  { id: 'review', label: 'Under Review' },
  { id: 'approved', label: 'Approved' },
  { id: 'denied', label: 'Denied' },
]

export default function AgentClaimsTab() {
  const [claims, setClaims] = useState<Claim[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  // Action states
  const [actionLoading, setActionLoading] = useState(false)
  const [adjusterName, setAdjusterName] = useState('')
  const [settlementAmount, setSettlementAmount] = useState('')
  const [settlementMethod, setSettlementMethod] = useState('check')
  const [noteContent, setNoteContent] = useState('')
  const [denyReason, setDenyReason] = useState('')
  const [approveAmount, setApproveAmount] = useState('')
  const [showApproveForm, setShowApproveForm] = useState(false)
  const [showDenyForm, setShowDenyForm] = useState(false)
  const [showSettlementForm, setShowSettlementForm] = useState(false)

  const fetchClaims = async () => {
    setLoading(true)
    try {
      const res = await agentApi.getClaims({ status: statusFilter || undefined })
      setClaims(res.claims)
    } catch (err) {
      console.error('Failed to fetch claims:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchClaims()
  }, [statusFilter])

  const selectClaim = async (claim: Claim) => {
    setDetailLoading(true)
    setSelectedClaim(claim)
    resetActionForms()
    try {
      const res = await agentApi.getClaimDetail(claim.id)
      setSelectedClaim(res.claim)
    } catch {
      // keep the basic claim data
    } finally {
      setDetailLoading(false)
    }
  }

  const resetActionForms = () => {
    setShowApproveForm(false)
    setShowDenyForm(false)
    setShowSettlementForm(false)
    setAdjusterName('')
    setSettlementAmount('')
    setSettlementMethod('check')
    setNoteContent('')
    setDenyReason('')
    setApproveAmount('')
  }

  const handleApprove = async () => {
    if (!selectedClaim || !approveAmount) return
    setActionLoading(true)
    try {
      await agentApi.approveClaim(selectedClaim.id, Math.round(parseFloat(approveAmount) * 100))
      const res = await agentApi.getClaimDetail(selectedClaim.id)
      setSelectedClaim(res.claim)
      setShowApproveForm(false)
      setApproveAmount('')
      fetchClaims()
    } catch (err) {
      console.error('Failed to approve claim:', err)
    } finally {
      setActionLoading(false)
    }
  }

  const handleDeny = async () => {
    if (!selectedClaim || !denyReason) return
    setActionLoading(true)
    try {
      await agentApi.denyClaim(selectedClaim.id, denyReason)
      const res = await agentApi.getClaimDetail(selectedClaim.id)
      setSelectedClaim(res.claim)
      setShowDenyForm(false)
      setDenyReason('')
      fetchClaims()
    } catch (err) {
      console.error('Failed to deny claim:', err)
    } finally {
      setActionLoading(false)
    }
  }

  const handleAssignAdjuster = async () => {
    if (!selectedClaim || !adjusterName) return
    setActionLoading(true)
    try {
      await agentApi.assignAdjuster(selectedClaim.id, adjusterName)
      const res = await agentApi.getClaimDetail(selectedClaim.id)
      setSelectedClaim(res.claim)
      setAdjusterName('')
    } catch (err) {
      console.error('Failed to assign adjuster:', err)
    } finally {
      setActionLoading(false)
    }
  }

  const handleSetSettlement = async () => {
    if (!selectedClaim || !settlementAmount) return
    setActionLoading(true)
    try {
      await agentApi.setSettlement(selectedClaim.id, {
        amountApproved: Math.round(parseFloat(settlementAmount) * 100),
        settlementMethod,
      })
      const res = await agentApi.getClaimDetail(selectedClaim.id)
      setSelectedClaim(res.claim)
      setShowSettlementForm(false)
      setSettlementAmount('')
      fetchClaims()
    } catch (err) {
      console.error('Failed to set settlement:', err)
    } finally {
      setActionLoading(false)
    }
  }

  const handleAddNote = async () => {
    if (!selectedClaim || !noteContent.trim()) return
    setActionLoading(true)
    try {
      await agentApi.addClaimNote(selectedClaim.id, noteContent.trim())
      const res = await agentApi.getClaimDetail(selectedClaim.id)
      setSelectedClaim(res.claim)
      setNoteContent('')
    } catch (err) {
      console.error('Failed to add note:', err)
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl font-display font-bold">Claims</h1>
        <p className="text-text-muted mt-1">Review and manage insurance claims</p>
      </motion.div>

      {/* Filter Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit"
      >
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setStatusFilter(tab.id)}
            className={cn(
              'px-4 py-2 rounded-md text-sm font-medium transition-all duration-200',
              statusFilter === tab.id
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-text-muted hover:text-text-main'
            )}
          >
            {tab.label}
          </button>
        ))}
      </motion.div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="flex gap-6">
          {/* Claims Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className={cn('flex-1 min-w-0', selectedClaim && 'hidden lg:block')}
          >
            <Card className="p-0 overflow-hidden">
              {claims.length === 0 ? (
                <p className="text-sm text-text-muted text-center py-8">No claims found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Claim #</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Type</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Amount</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Status</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Filed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {claims.map((claim) => (
                        <tr
                          key={claim.id}
                          onClick={() => selectClaim(claim)}
                          className={cn(
                            'border-b border-gray-50 last:border-0 hover:bg-gray-50 cursor-pointer transition-colors',
                            selectedClaim?.id === claim.id && 'bg-purple-50'
                          )}
                        >
                          <td className="px-6 py-4 font-medium">{claim.claimNumber}</td>
                          <td className="px-6 py-4 text-text-muted capitalize">{claim.type}</td>
                          <td className="px-6 py-4">{formatCurrency(claim.amountClaimed / 100)}</td>
                          <td className="px-6 py-4">
                            <Badge variant={claimStatusVariant(claim.status)}>{claim.status}</Badge>
                          </td>
                          <td className="px-6 py-4 text-text-muted">{formatDate(claim.filedDate)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </motion.div>

          {/* Claim Detail Panel */}
          {selectedClaim && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full lg:w-[440px] shrink-0 space-y-4"
            >
              {/* Header */}
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-display font-bold">{selectedClaim.claimNumber}</h2>
                  <button
                    onClick={() => { setSelectedClaim(null); resetActionForms() }}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-text-muted lg:block hidden"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setSelectedClaim(null); resetActionForms() }}
                    className="lg:hidden"
                  >
                    Back
                  </Button>
                </div>

                {detailLoading ? (
                  <div className="flex justify-center py-4">
                    <span className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : (
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-text-light">Status</span>
                      <Badge variant={claimStatusVariant(selectedClaim.status)}>{selectedClaim.status}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-light">Type</span>
                      <span className="font-medium capitalize">{selectedClaim.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-light">Amount Claimed</span>
                      <span className="font-medium">{formatCurrency(selectedClaim.amountClaimed / 100)}</span>
                    </div>
                    {selectedClaim.amountApproved != null && (
                      <div className="flex justify-between">
                        <span className="text-text-light">Amount Approved</span>
                        <span className="font-medium text-green-600">{formatCurrency(selectedClaim.amountApproved / 100)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-text-light">Filed</span>
                      <span className="font-medium">{formatDate(selectedClaim.filedDate)}</span>
                    </div>
                    {selectedClaim.incidentDate && (
                      <div className="flex justify-between">
                        <span className="text-text-light">Incident Date</span>
                        <span className="font-medium">{formatDate(selectedClaim.incidentDate)}</span>
                      </div>
                    )}
                    {selectedClaim.incidentLocation && (
                      <div className="flex justify-between">
                        <span className="text-text-light">Location</span>
                        <span className="font-medium">{selectedClaim.incidentLocation}</span>
                      </div>
                    )}
                    {selectedClaim.adjusterName && (
                      <div className="flex justify-between">
                        <span className="text-text-light">Adjuster</span>
                        <span className="font-medium">{selectedClaim.adjusterName}</span>
                      </div>
                    )}
                    {selectedClaim.settlementMethod && (
                      <div className="flex justify-between">
                        <span className="text-text-light">Settlement</span>
                        <span className="font-medium capitalize">{selectedClaim.settlementMethod}</span>
                      </div>
                    )}
                    {selectedClaim.description && (
                      <div className="pt-2 border-t border-gray-50">
                        <p className="text-text-light text-xs mb-1">Description</p>
                        <p className="text-sm">{selectedClaim.description}</p>
                      </div>
                    )}
                  </div>
                )}
              </Card>

              {/* Actions */}
              {!detailLoading && (selectedClaim.status === 'reported' || selectedClaim.status === 'review' || selectedClaim.status === 'estimation') && (
                <Card>
                  <h3 className="text-sm font-semibold mb-3">Actions</h3>
                  <div className="space-y-3">
                    {/* Approve / Deny buttons */}
                    {!showApproveForm && !showDenyForm && !showSettlementForm && (
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="secondary" onClick={() => setShowApproveForm(true)}>
                          Approve
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setShowDenyForm(true)}>
                          Deny
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setShowSettlementForm(true)}>
                          Set Settlement
                        </Button>
                      </div>
                    )}

                    {/* Approve Form */}
                    {showApproveForm && (
                      <div className="space-y-2 bg-green-50 rounded-lg p-3">
                        <Input
                          label="Approved Amount ($)"
                          type="number"
                          placeholder="Enter amount"
                          value={approveAmount}
                          onChange={(e) => setApproveAmount(e.target.value)}
                        />
                        <div className="flex gap-2">
                          <Button size="sm" variant="secondary" loading={actionLoading} onClick={handleApprove}>
                            Confirm Approve
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setShowApproveForm(false)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Deny Form */}
                    {showDenyForm && (
                      <div className="space-y-2 bg-red-50 rounded-lg p-3">
                        <Textarea
                          label="Reason for Denial"
                          placeholder="Enter reason..."
                          value={denyReason}
                          onChange={(e) => setDenyReason(e.target.value)}
                        />
                        <div className="flex gap-2">
                          <Button size="sm" variant="secondary" loading={actionLoading} onClick={handleDeny}>
                            Confirm Deny
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setShowDenyForm(false)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Settlement Form */}
                    {showSettlementForm && (
                      <div className="space-y-2 bg-blue-50 rounded-lg p-3">
                        <Input
                          label="Settlement Amount ($)"
                          type="number"
                          placeholder="Enter amount"
                          value={settlementAmount}
                          onChange={(e) => setSettlementAmount(e.target.value)}
                        />
                        <Select
                          label="Method"
                          options={[
                            { value: 'check', label: 'Check' },
                            { value: 'direct_deposit', label: 'Direct Deposit' },
                            { value: 'wire', label: 'Wire Transfer' },
                          ]}
                          value={settlementMethod}
                          onChange={(e) => setSettlementMethod(e.target.value)}
                        />
                        <div className="flex gap-2">
                          <Button size="sm" variant="secondary" loading={actionLoading} onClick={handleSetSettlement}>
                            Set Settlement
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setShowSettlementForm(false)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Assign Adjuster */}
                    <div className="pt-2 border-t border-gray-100">
                      <p className="text-xs font-semibold text-text-muted mb-2">Assign Adjuster</p>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Adjuster name"
                          value={adjusterName}
                          onChange={(e) => setAdjusterName(e.target.value)}
                          className="flex-1"
                        />
                        <Button size="sm" variant="ghost" loading={actionLoading} onClick={handleAssignAdjuster}>
                          Assign
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {/* Timeline (Steps) */}
              {!detailLoading && selectedClaim.steps && selectedClaim.steps.length > 0 && (
                <Card>
                  <h3 className="text-sm font-semibold mb-3">Timeline</h3>
                  <div className="space-y-0">
                    {[...selectedClaim.steps]
                      .sort((a: ClaimStep, b: ClaimStep) => a.sortOrder - b.sortOrder)
                      .map((step: ClaimStep, i: number) => (
                        <div key={step.id} className="flex gap-3 pb-3 last:pb-0">
                          <div className="flex flex-col items-center">
                            <div
                              className={cn(
                                'w-3 h-3 rounded-full shrink-0',
                                step.status === 'completed' && 'bg-green-500',
                                step.status === 'active' && 'bg-purple-500',
                                step.status === 'pending' && 'bg-gray-300'
                              )}
                            />
                            {i < selectedClaim.steps.length - 1 && (
                              <div className="w-px flex-1 bg-gray-200 mt-1" />
                            )}
                          </div>
                          <div className="pb-3">
                            <p className={cn(
                              'text-sm font-medium',
                              step.status === 'pending' && 'text-text-light'
                            )}>
                              {step.label}
                            </p>
                            {step.completedAt && (
                              <p className="text-xs text-text-muted">{formatDate(step.completedAt)}</p>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </Card>
              )}

              {/* Documents */}
              {!detailLoading && selectedClaim.documents && selectedClaim.documents.length > 0 && (
                <Card>
                  <h3 className="text-sm font-semibold mb-3">Documents</h3>
                  <div className="space-y-2">
                    {selectedClaim.documents.map((doc: ClaimDocument) => (
                      <div key={doc.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-light shrink-0">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                        </svg>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{doc.filename}</p>
                          <p className="text-xs text-text-muted capitalize">{doc.type.replace(/_/g, ' ')} - {formatDate(doc.uploadedAt)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Notes */}
              {!detailLoading && (
                <Card>
                  <h3 className="text-sm font-semibold mb-3">Notes</h3>
                  {selectedClaim.notes && selectedClaim.notes.length > 0 && (
                    <div className="space-y-3 mb-4 max-h-[300px] overflow-y-auto">
                      {selectedClaim.notes.map((note: ClaimNote) => (
                        <div key={note.id} className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant={note.authorType === 'agent' ? 'info' : 'neutral'}>
                              {note.authorType}
                            </Badge>
                            <span className="text-xs text-text-light">{formatDate(note.createdAt)}</span>
                          </div>
                          <p className="text-sm">{note.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Add a note..."
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      className="flex-1 min-h-[60px]"
                    />
                  </div>
                  <div className="flex justify-end mt-2">
                    <Button size="sm" variant="secondary" loading={actionLoading} onClick={handleAddNote}>
                      Add Note
                    </Button>
                  </div>
                </Card>
              )}
            </motion.div>
          )}
        </div>
      )}
    </div>
  )
}
