import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Button from '@/components/ui/Button.tsx'
import Modal from '@/components/ui/Modal.tsx'
import Input from '@/components/ui/Input.tsx'
import Select from '@/components/ui/Select.tsx'
import { agentApi } from '@/lib/api/agent.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { cn } from '@/lib/cn.ts'
import type { Policy, Endorsement } from '@/types/index.ts'

const Spinner = () => (
  <div className="flex items-center justify-center py-12">
    <span className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
  </div>
)

const policyStatusVariant = (status: string): 'success' | 'warning' | 'neutral' | 'info' => {
  switch (status) {
    case 'active': return 'success'
    case 'pending': return 'warning'
    case 'expired': case 'cancelled': case 'lapsed': return 'neutral'
    default: return 'neutral'
  }
}

const typeOptions = [
  { value: '', label: 'All Types' },
  { value: 'auto', label: 'Auto' },
  { value: 'health', label: 'Health' },
  { value: 'home', label: 'Home' },
  { value: 'travel', label: 'Travel' },
  { value: 'life', label: 'Life' },
  { value: 'bike', label: 'Bike' },
  { value: 'workers_comp', label: 'Workers Comp' },
]

const statusOptions = [
  { value: '', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending' },
  { value: 'expired', label: 'Expired' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'lapsed', label: 'Lapsed' },
]

interface IssuePolicyForm {
  userId: string
  type: string
  displayName: string
  premium: string
  premiumFrequency: string
  deductible: string
  coverageLimit: string
  validFrom: string
  validUntil: string
  autoRenew: boolean
}

const emptyForm: IssuePolicyForm = {
  userId: '',
  type: 'auto',
  displayName: '',
  premium: '',
  premiumFrequency: 'monthly',
  deductible: '',
  coverageLimit: '',
  validFrom: '',
  validUntil: '',
  autoRenew: true,
}

export default function AgentPoliciesTab() {
  const [policies, setPolicies] = useState<Policy[]>([])
  const [loading, setLoading] = useState(true)
  const [filterType, setFilterType] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null)
  const [showIssueModal, setShowIssueModal] = useState(false)
  const [form, setForm] = useState<IssuePolicyForm>(emptyForm)
  const [issuing, setIssuing] = useState(false)
  const [endorsementLoading, setEndorsementLoading] = useState<string | null>(null)

  const fetchPolicies = async () => {
    setLoading(true)
    try {
      const res = await agentApi.getPolicies({
        type: filterType || undefined,
        status: filterStatus || undefined,
      })
      setPolicies(res.policies)
    } catch (err) {
      console.error('Failed to fetch policies:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPolicies()
  }, [filterType, filterStatus])

  const handleIssuePolicy = async () => {
    if (!form.userId || !form.displayName || !form.premium || !form.validFrom || !form.validUntil) return
    setIssuing(true)
    try {
      await agentApi.issuePolicy({
        userId: form.userId,
        type: form.type,
        displayName: form.displayName,
        premium: Math.round(parseFloat(form.premium) * 100),
        premiumFrequency: form.premiumFrequency,
        deductible: form.deductible ? Math.round(parseFloat(form.deductible) * 100) : undefined,
        coverageLimit: form.coverageLimit ? Math.round(parseFloat(form.coverageLimit) * 100) : undefined,
        validFrom: form.validFrom,
        validUntil: form.validUntil,
        autoRenew: form.autoRenew,
      })
      setShowIssueModal(false)
      setForm(emptyForm)
      fetchPolicies()
    } catch (err) {
      console.error('Failed to issue policy:', err)
    } finally {
      setIssuing(false)
    }
  }

  const handleEndorsement = async (policyId: string, endorsementId: string, status: 'approved' | 'rejected') => {
    setEndorsementLoading(endorsementId)
    try {
      await agentApi.handleEndorsement(policyId, endorsementId, status)
      // Refresh the selected policy
      if (selectedPolicy?.id === policyId) {
        const res = await agentApi.getPolicyDetail(policyId)
        setSelectedPolicy(res.policy)
      }
      fetchPolicies()
    } catch (err) {
      console.error('Failed to handle endorsement:', err)
    } finally {
      setEndorsementLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-display font-bold">Policies</h1>
          <p className="text-text-muted mt-1">Manage and issue insurance policies</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setShowIssueModal(true)}>
          + Issue New Policy
        </Button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="flex flex-wrap gap-3"
      >
        <Select
          options={typeOptions}
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="w-40"
        />
        <Select
          options={statusOptions}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="w-40"
        />
      </motion.div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="flex gap-6">
          {/* Policy Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className={cn('flex-1 min-w-0', selectedPolicy && 'hidden lg:block')}
          >
            <Card className="p-0 overflow-hidden">
              {policies.length === 0 ? (
                <p className="text-sm text-text-muted text-center py-8">No policies found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Policy #</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Type</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Status</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Premium</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Valid From</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Valid Until</th>
                      </tr>
                    </thead>
                    <tbody>
                      {policies.map((policy) => (
                        <tr
                          key={policy.id}
                          onClick={() => setSelectedPolicy(policy)}
                          className={cn(
                            'border-b border-gray-50 last:border-0 hover:bg-gray-50 cursor-pointer transition-colors',
                            selectedPolicy?.id === policy.id && 'bg-purple-50'
                          )}
                        >
                          <td className="px-6 py-4 font-medium">{policy.policyNumber}</td>
                          <td className="px-6 py-4 text-text-muted capitalize">{policy.type}</td>
                          <td className="px-6 py-4">
                            <Badge variant={policyStatusVariant(policy.status)}>{policy.status}</Badge>
                          </td>
                          <td className="px-6 py-4">{formatCurrency(policy.premium / 100)}/{policy.premiumFrequency}</td>
                          <td className="px-6 py-4 text-text-muted">{formatDate(policy.validFrom)}</td>
                          <td className="px-6 py-4 text-text-muted">{formatDate(policy.validUntil)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </motion.div>

          {/* Policy Detail Panel */}
          {selectedPolicy && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full lg:w-[400px] shrink-0"
            >
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-display font-bold">{selectedPolicy.displayName}</h2>
                  <button
                    onClick={() => setSelectedPolicy(null)}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-text-muted"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-text-light">Policy Number</span>
                    <span className="font-medium">{selectedPolicy.policyNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-light">Type</span>
                    <span className="font-medium capitalize">{selectedPolicy.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-light">Status</span>
                    <Badge variant={policyStatusVariant(selectedPolicy.status)}>{selectedPolicy.status}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-light">Premium</span>
                    <span className="font-medium">{formatCurrency(selectedPolicy.premium / 100)}/{selectedPolicy.premiumFrequency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-light">Deductible</span>
                    <span className="font-medium">{formatCurrency(selectedPolicy.deductible / 100)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-light">Coverage Limit</span>
                    <span className="font-medium">{formatCurrency(selectedPolicy.coverageLimit / 100)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-light">Valid</span>
                    <span className="font-medium">{formatDate(selectedPolicy.validFrom)} - {formatDate(selectedPolicy.validUntil)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-light">Auto Renew</span>
                    <span className="font-medium">{selectedPolicy.autoRenew ? 'Yes' : 'No'}</span>
                  </div>
                </div>

                {/* Endorsements */}
                {selectedPolicy.endorsements && selectedPolicy.endorsements.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-gray-100">
                    <h3 className="text-sm font-semibold mb-3">Pending Endorsements</h3>
                    <div className="space-y-3">
                      {selectedPolicy.endorsements
                        .filter((e: Endorsement) => e.status === 'pending')
                        .map((endorsement: Endorsement) => (
                          <div key={endorsement.id} className="bg-gray-50 rounded-lg p-3">
                            <p className="text-sm font-medium capitalize">{endorsement.type.replace(/_/g, ' ')}</p>
                            {endorsement.description && (
                              <p className="text-xs text-text-muted mt-1">{endorsement.description}</p>
                            )}
                            <p className="text-xs text-text-light mt-1">Requested {formatDate(endorsement.createdAt)}</p>
                            <div className="flex gap-2 mt-2">
                              <Button
                                size="sm"
                                variant="secondary"
                                loading={endorsementLoading === endorsement.id}
                                onClick={() => handleEndorsement(selectedPolicy.id, endorsement.id, 'approved')}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                loading={endorsementLoading === endorsement.id}
                                onClick={() => handleEndorsement(selectedPolicy.id, endorsement.id, 'rejected')}
                              >
                                Reject
                              </Button>
                            </div>
                          </div>
                        ))}
                      {selectedPolicy.endorsements.filter((e: Endorsement) => e.status === 'pending').length === 0 && (
                        <p className="text-xs text-text-muted">No pending endorsements.</p>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            </motion.div>
          )}
        </div>
      )}

      {/* Issue Policy Modal */}
      <Modal isOpen={showIssueModal} onClose={() => setShowIssueModal(false)} title="Issue New Policy">
        <div className="space-y-4">
          <Input
            label="Customer ID"
            placeholder="Enter customer ID"
            value={form.userId}
            onChange={(e) => setForm((f) => ({ ...f, userId: e.target.value }))}
          />
          <Select
            label="Policy Type"
            options={typeOptions.filter((t) => t.value !== '')}
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
          />
          <Input
            label="Display Name"
            placeholder="e.g. Auto Insurance - Full Coverage"
            value={form.displayName}
            onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Premium ($)"
              type="number"
              placeholder="150.00"
              value={form.premium}
              onChange={(e) => setForm((f) => ({ ...f, premium: e.target.value }))}
            />
            <Select
              label="Frequency"
              options={[
                { value: 'monthly', label: 'Monthly' },
                { value: 'quarterly', label: 'Quarterly' },
                { value: 'yearly', label: 'Yearly' },
              ]}
              value={form.premiumFrequency}
              onChange={(e) => setForm((f) => ({ ...f, premiumFrequency: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Deductible ($)"
              type="number"
              placeholder="500.00"
              value={form.deductible}
              onChange={(e) => setForm((f) => ({ ...f, deductible: e.target.value }))}
            />
            <Input
              label="Coverage Limit ($)"
              type="number"
              placeholder="100000.00"
              value={form.coverageLimit}
              onChange={(e) => setForm((f) => ({ ...f, coverageLimit: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Valid From"
              type="date"
              value={form.validFrom}
              onChange={(e) => setForm((f) => ({ ...f, validFrom: e.target.value }))}
            />
            <Input
              label="Valid Until"
              type="date"
              value={form.validUntil}
              onChange={(e) => setForm((f) => ({ ...f, validUntil: e.target.value }))}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.autoRenew}
              onChange={(e) => setForm((f) => ({ ...f, autoRenew: e.target.checked }))}
              className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            Auto-renew policy
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowIssueModal(false)}>Cancel</Button>
            <Button variant="secondary" loading={issuing} onClick={handleIssuePolicy}>
              Issue Policy
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
