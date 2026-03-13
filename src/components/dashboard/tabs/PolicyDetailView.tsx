import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Button from '@/components/ui/Button.tsx'
import Modal from '@/components/ui/Modal.tsx'
import Input from '@/components/ui/Input.tsx'
import Select from '@/components/ui/Select.tsx'
import Textarea from '@/components/ui/Textarea.tsx'
import Spinner from '@/components/ui/Spinner.tsx'
import { policiesApi } from '@/lib/api/policies.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { useNotificationStore } from '@/stores/notification.store.ts'
import type { Policy, PolicyCoverage, PolicyDocument, Endorsement, PolicyStatus } from '@/types/index.ts'

interface PolicyDetailViewProps {
  policyId: string
  onBack: () => void
}

const statusBadge: Record<PolicyStatus, 'success' | 'error' | 'warning' | 'neutral'> = {
  active: 'success',
  expired: 'error',
  pending: 'warning',
  cancelled: 'neutral',
  lapsed: 'error',
}

const endorsementStatusBadge: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'error',
}

export default function PolicyDetailView({ policyId, onBack }: PolicyDetailViewProps) {
  const addNotification = useNotificationStore((s) => s.addNotification)

  const [policy, setPolicy] = useState<Policy | null>(null)
  const [coverages, setCoverages] = useState<PolicyCoverage[]>([])
  const [documents, setDocuments] = useState<PolicyDocument[]>([])
  const [endorsements, setEndorsements] = useState<Endorsement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [endorsementModalOpen, setEndorsementModalOpen] = useState(false)
  const [endorsementForm, setEndorsementForm] = useState({ type: 'modify', description: '', effectiveDate: '' })
  const [submittingEndorsement, setSubmittingEndorsement] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchAll = async () => {
    try {
      setLoading(true)
      setError(null)
      const [policyRes, coveragesRes, docsRes, endorsementsRes] = await Promise.all([
        policiesApi.getDetail(policyId),
        policiesApi.getCoverages(policyId),
        policiesApi.getDocuments(policyId),
        policiesApi.getEndorsements(policyId),
      ])
      setPolicy(policyRes.policy)
      setCoverages(coveragesRes.coverages)
      setDocuments(docsRes.documents)
      setEndorsements(endorsementsRes.endorsements)
    } catch (err) {
      setError((err as Error).message || 'Failed to load policy details')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [policyId])

  const handleRequestRenewal = async () => {
    try {
      setActionLoading('renewal')
      await policiesApi.requestRenewal(policyId)
      addNotification('Renewal request submitted successfully!')
      await fetchAll()
    } catch (err) {
      addNotification(`Failed: ${(err as Error).message}`)
    } finally {
      setActionLoading(null)
    }
  }

  const handleRequestCancellation = async () => {
    try {
      setActionLoading('cancel')
      await policiesApi.requestCancellation(policyId)
      addNotification('Cancellation request submitted.')
      await fetchAll()
    } catch (err) {
      addNotification(`Failed: ${(err as Error).message}`)
    } finally {
      setActionLoading(null)
    }
  }

  const handleSubmitEndorsement = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSubmittingEndorsement(true)
      await policiesApi.submitEndorsement(policyId, {
        type: endorsementForm.type,
        description: endorsementForm.description || undefined,
        effectiveDate: endorsementForm.effectiveDate || undefined,
      })
      addNotification('Endorsement request submitted!')
      setEndorsementModalOpen(false)
      setEndorsementForm({ type: 'modify', description: '', effectiveDate: '' })
      await fetchAll()
    } catch (err) {
      addNotification(`Failed: ${(err as Error).message}`)
    } finally {
      setSubmittingEndorsement(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="md" className="text-purple-600" />
      </div>
    )
  }

  if (error || !policy) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 font-medium">{error || 'Policy not found'}</p>
        <button onClick={onBack} className="mt-4 text-sm font-semibold text-purple-600">
          Back to Policies
        </button>
      </div>
    )
  }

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
        Back to Policies
      </button>

      {/* Header */}
      <Card className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{policy.icon}</span>
              <h1 className="font-display text-xl md:text-2xl font-bold">{policy.displayName}</h1>
              <Badge variant={statusBadge[policy.status] || 'neutral'}>
                {policy.status.charAt(0).toUpperCase() + policy.status.slice(1)}
              </Badge>
            </div>
            <p className="text-sm text-text-muted">
              {policy.policyNumber} &bull; Valid {formatDate(policy.validFrom)} - {formatDate(policy.validUntil)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-text-muted">Premium</p>
            <p className="text-2xl font-display font-bold font-mono">
              {formatCurrency(policy.premium / 100)}
              <span className="text-sm font-normal text-text-muted">
                /{policy.premiumFrequency === 'monthly' ? 'mo' : policy.premiumFrequency === 'quarterly' ? 'qtr' : 'yr'}
              </span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100">
          <div>
            <p className="text-xs text-text-muted uppercase font-semibold">Deductible</p>
            <p className="text-sm font-mono font-semibold mt-1">{formatCurrency(policy.deductible / 100)}</p>
          </div>
          <div>
            <p className="text-xs text-text-muted uppercase font-semibold">Coverage Limit</p>
            <p className="text-sm font-mono font-semibold mt-1">{formatCurrency(policy.coverageLimit / 100)}</p>
          </div>
          <div>
            <p className="text-xs text-text-muted uppercase font-semibold">Auto-Renew</p>
            <p className="text-sm font-semibold mt-1">{policy.autoRenew ? 'Yes' : 'No'}</p>
          </div>
          <div>
            <p className="text-xs text-text-muted uppercase font-semibold">Type</p>
            <p className="text-sm font-semibold mt-1 capitalize">{policy.type.replace('_', ' ')}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-gray-100">
          <Button
            size="sm"
            onClick={handleRequestRenewal}
            loading={actionLoading === 'renewal'}
            disabled={policy.status !== 'active'}
          >
            Request Renewal
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleRequestCancellation}
            loading={actionLoading === 'cancel'}
            disabled={policy.status !== 'active'}
            className="!text-red-500 hover:!bg-red-50"
          >
            Request Cancellation
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setEndorsementModalOpen(true)}>
            Request Endorsement
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Coverage Breakdown */}
        <Card>
          <h3 className="font-display font-bold mb-4">Coverage Breakdown</h3>
          {coverages.length === 0 ? (
            <p className="text-sm text-text-muted">No coverage details available.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs font-semibold text-text-muted uppercase py-2">Coverage</th>
                    <th className="text-right text-xs font-semibold text-text-muted uppercase py-2">Limit</th>
                    <th className="text-right text-xs font-semibold text-text-muted uppercase py-2">Deductible</th>
                  </tr>
                </thead>
                <tbody>
                  {coverages.map((c) => (
                    <tr key={c.id} className="border-b border-gray-50">
                      <td className="py-3">
                        <p className="text-sm font-medium">{c.name}</p>
                        {c.description && (
                          <p className="text-xs text-text-muted mt-0.5">{c.description}</p>
                        )}
                      </td>
                      <td className="py-3 text-right text-sm font-mono">
                        {formatCurrency(c.limitAmount / 100)}
                      </td>
                      <td className="py-3 text-right text-sm font-mono">
                        {formatCurrency(c.deductibleAmount / 100)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Documents */}
        <Card>
          <h3 className="font-display font-bold mb-4">Documents</h3>
          {documents.length === 0 ? (
            <p className="text-sm text-text-muted">No documents available.</p>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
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
      </div>

      {/* Endorsement History */}
      <Card>
        <h3 className="font-display font-bold mb-4">Endorsement History</h3>
        {endorsements.length === 0 ? (
          <p className="text-sm text-text-muted">No endorsements on record.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-text-muted uppercase py-2 px-3">Type</th>
                  <th className="text-left text-xs font-semibold text-text-muted uppercase py-2 px-3">Description</th>
                  <th className="text-left text-xs font-semibold text-text-muted uppercase py-2 px-3">Status</th>
                  <th className="text-left text-xs font-semibold text-text-muted uppercase py-2 px-3">Effective</th>
                  <th className="text-left text-xs font-semibold text-text-muted uppercase py-2 px-3">Requested</th>
                </tr>
              </thead>
              <tbody>
                {endorsements.map((end) => (
                  <tr key={end.id} className="border-b border-gray-50">
                    <td className="py-3 px-3 text-sm capitalize">{end.type.replace(/_/g, ' ')}</td>
                    <td className="py-3 px-3 text-sm text-text-muted">{end.description || '-'}</td>
                    <td className="py-3 px-3">
                      <Badge variant={endorsementStatusBadge[end.status] || 'neutral'}>
                        {end.status.charAt(0).toUpperCase() + end.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-sm text-text-muted">
                      {end.effectiveDate ? formatDate(end.effectiveDate) : '-'}
                    </td>
                    <td className="py-3 px-3 text-sm text-text-muted">{formatDate(end.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Endorsement Modal */}
      <Modal
        isOpen={endorsementModalOpen}
        onClose={() => setEndorsementModalOpen(false)}
        title="Request Endorsement"
      >
        <form onSubmit={handleSubmitEndorsement} className="space-y-4">
          <Select
            label="Endorsement Type"
            id="end-type"
            value={endorsementForm.type}
            onChange={(e) => setEndorsementForm((p) => ({ ...p, type: e.target.value }))}
            options={[
              { value: 'add_coverage', label: 'Add Coverage' },
              { value: 'remove_coverage', label: 'Remove Coverage' },
              { value: 'add_driver', label: 'Add Driver' },
              { value: 'remove_driver', label: 'Remove Driver' },
              { value: 'add_vehicle', label: 'Add Vehicle' },
              { value: 'modify', label: 'General Modification' },
            ]}
            required
          />
          <Textarea
            label="Description"
            id="end-desc"
            value={endorsementForm.description}
            onChange={(e) => setEndorsementForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Describe the change you need..."
            required
          />
          <Input
            label="Effective Date"
            id="end-date"
            type="date"
            value={endorsementForm.effectiveDate}
            onChange={(e) => setEndorsementForm((p) => ({ ...p, effectiveDate: e.target.value }))}
          />
          <Button type="submit" loading={submittingEndorsement} className="w-full !rounded-xl">
            Submit Request
          </Button>
        </form>
      </Modal>
    </motion.div>
  )
}
