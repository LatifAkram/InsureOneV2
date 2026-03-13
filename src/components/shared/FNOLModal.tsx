import { useState, useEffect } from 'react'
import Modal from '@/components/ui/Modal.tsx'
import Select from '@/components/ui/Select.tsx'
import Input from '@/components/ui/Input.tsx'
import Textarea from '@/components/ui/Textarea.tsx'
import Button from '@/components/ui/Button.tsx'
import { useNotificationStore } from '@/stores/notification.store.ts'
import { policiesApi } from '@/lib/api/policies.api.ts'
import { claimsApi } from '@/lib/api/claims.api.ts'
import { cn } from '@/lib/cn.ts'
import type { Policy } from '@/types/index.ts'

interface FNOLModalProps {
  isOpen: boolean
  onClose: () => void
}

const claimTypes = [
  { value: '', label: 'Select type...' },
  { value: 'collision', label: 'Collision' },
  { value: 'theft', label: 'Theft' },
  { value: 'weather', label: 'Weather Damage' },
  { value: 'fire', label: 'Fire' },
  { value: 'medical', label: 'Medical' },
  { value: 'liability', label: 'Liability' },
  { value: 'other', label: 'Other' },
]

export default function FNOLModal({ isOpen, onClose }: FNOLModalProps) {
  const addNotification = useNotificationStore((s) => s.addNotification)

  const [step, setStep] = useState(1)
  const [policies, setPolicies] = useState<Policy[]>([])
  const [loadingPolicies, setLoadingPolicies] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  // Form state
  const [policyId, setPolicyId] = useState('')
  const [incidentDate, setIncidentDate] = useState('')
  const [claimType, setClaimType] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [estimatedAmount, setEstimatedAmount] = useState('')

  useEffect(() => {
    if (isOpen) {
      setStep(1)
      setPolicyId('')
      setIncidentDate('')
      setClaimType('')
      setDescription('')
      setLocation('')
      setEstimatedAmount('')
      setSuccess(null)
      fetchPolicies()
    }
  }, [isOpen])

  const fetchPolicies = async () => {
    try {
      setLoadingPolicies(true)
      const res = await policiesApi.list({ status: 'active' })
      setPolicies(res.policies)
    } catch {
      // silently fail, user can still type manually
    } finally {
      setLoadingPolicies(false)
    }
  }

  const policyOptions = [
    { value: '', label: loadingPolicies ? 'Loading policies...' : 'Select a policy...' },
    ...policies.map((p) => ({
      value: p.id,
      label: `${p.displayName} (${p.policyNumber})`,
    })),
  ]

  const canGoToStep2 = policyId && incidentDate && claimType
  const canGoToStep3 = description.trim().length > 0

  const handleSubmit = async () => {
    try {
      setSubmitting(true)
      const res = await claimsApi.fileClaim({
        policyId,
        type: claimType,
        description,
        incidentDate,
        incidentLocation: location || undefined,
        amountClaimed: estimatedAmount ? Math.round(Number(estimatedAmount) * 100) : undefined,
      })
      setSuccess(res.claim.claimNumber)
      addNotification(`FNOL submitted successfully! Claim ID: ${res.claim.claimNumber}`)
    } catch (err) {
      addNotification(`Failed to file claim: ${(err as Error).message}`)
    } finally {
      setSubmitting(false)
    }
  }

  const selectedPolicy = policies.find((p) => p.id === policyId)

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="File New Claim (FNOL)">
      {success ? (
        <div className="text-center py-6">
          <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h3 className="font-display text-lg font-bold mb-2">Claim Filed Successfully</h3>
          <p className="text-sm text-text-muted mb-1">Your claim number is:</p>
          <p className="text-lg font-mono font-bold text-purple-600">{success}</p>
          <p className="text-sm text-text-muted mt-3 mb-6">
            You can track the progress in your ClaimCenter.
          </p>
          <Button onClick={onClose} className="!rounded-xl">
            Done
          </Button>
        </div>
      ) : (
        <>
          {/* Step indicators */}
          <div className="flex items-center gap-2 mb-6">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={cn(
                    'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                    step > s && 'bg-green-500 text-white',
                    step === s && 'bg-purple-600 text-white',
                    step < s && 'bg-gray-100 text-text-light'
                  )}
                >
                  {step > s ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    s
                  )}
                </div>
                {s < 3 && (
                  <div className={cn('w-8 h-0.5 mx-1', step > s ? 'bg-green-500' : 'bg-gray-200')} />
                )}
              </div>
            ))}
          </div>

          {/* Step 1: Policy & Incident */}
          {step === 1 && (
            <div className="space-y-4">
              <Select
                label="Select Policy"
                id="fnol-policy"
                value={policyId}
                onChange={(e) => setPolicyId(e.target.value)}
                options={policyOptions}
                required
              />
              <Input
                label="Incident Date"
                id="fnol-date"
                type="date"
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                required
              />
              <Select
                label="Claim Type"
                id="fnol-type"
                value={claimType}
                onChange={(e) => setClaimType(e.target.value)}
                options={claimTypes}
                required
              />
              <Button
                onClick={() => setStep(2)}
                disabled={!canGoToStep2}
                className="w-full !rounded-xl"
              >
                Next
              </Button>
            </div>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <div className="space-y-4">
              <Textarea
                label="Description of Incident"
                id="fnol-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what happened in detail..."
                required
              />
              <Input
                label="Location of Incident"
                id="fnol-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. 123 Main St, City, State"
              />
              <Input
                label="Estimated Damage Amount ($)"
                id="fnol-amount"
                type="number"
                min={0}
                step={0.01}
                value={estimatedAmount}
                onChange={(e) => setEstimatedAmount(e.target.value)}
                placeholder="e.g. 5000"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-full text-sm font-semibold text-text-muted border border-gray-200 hover:bg-gray-50"
                >
                  Back
                </button>
                <Button
                  onClick={() => setStep(3)}
                  disabled={!canGoToStep3}
                  className="flex-1 !rounded-xl"
                >
                  Review
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Review & Submit */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div>
                  <p className="text-xs text-text-muted uppercase font-semibold">Policy</p>
                  <p className="text-sm font-medium">
                    {selectedPolicy
                      ? `${selectedPolicy.displayName} (${selectedPolicy.policyNumber})`
                      : policyId}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-text-muted uppercase font-semibold">Incident Date</p>
                    <p className="text-sm font-medium">{incidentDate}</p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted uppercase font-semibold">Type</p>
                    <p className="text-sm font-medium capitalize">{claimType}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase font-semibold">Description</p>
                  <p className="text-sm">{description}</p>
                </div>
                {location && (
                  <div>
                    <p className="text-xs text-text-muted uppercase font-semibold">Location</p>
                    <p className="text-sm">{location}</p>
                  </div>
                )}
                {estimatedAmount && (
                  <div>
                    <p className="text-xs text-text-muted uppercase font-semibold">Estimated Amount</p>
                    <p className="text-sm font-mono">${Number(estimatedAmount).toLocaleString()}</p>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-full text-sm font-semibold text-text-muted border border-gray-200 hover:bg-gray-50"
                >
                  Back
                </button>
                <Button
                  onClick={handleSubmit}
                  loading={submitting}
                  className="flex-1 !rounded-xl"
                >
                  Submit Claim
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </Modal>
  )
}
