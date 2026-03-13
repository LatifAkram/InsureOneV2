import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Button from '@/components/ui/Button.tsx'
import { agentApi } from '@/lib/api/agent.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import type { User, Policy, Claim, Payment } from '@/types/index.ts'

interface CustomerDetailViewProps {
  customerId: string
  onBack: () => void
}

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

const claimStatusVariant = (status: string): 'success' | 'warning' | 'neutral' | 'info' => {
  switch (status) {
    case 'reported': return 'warning'
    case 'review': case 'estimation': return 'info'
    case 'approved': case 'paid': return 'success'
    case 'denied': case 'closed': return 'neutral'
    default: return 'neutral'
  }
}

const paymentStatusVariant = (status: string): 'success' | 'warning' | 'neutral' | 'info' => {
  switch (status) {
    case 'paid': return 'success'
    case 'pending': return 'warning'
    case 'overdue': case 'failed': return 'warning'
    case 'refunded': return 'info'
    default: return 'neutral'
  }
}

export default function CustomerDetailView({ customerId, onBack }: CustomerDetailViewProps) {
  const [customer, setCustomer] = useState<User | null>(null)
  const [policies, setPolicies] = useState<Policy[]>([])
  const [claims, setClaims] = useState<Claim[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await agentApi.getCustomerDetail(customerId)
        setCustomer(res.customer)
        setPolicies(res.policies)
        setClaims(res.claims)
        setPayments(res.payments)
      } catch (err) {
        console.error('Failed to load customer detail:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [customerId])

  if (loading) return <Spinner />
  if (!customer) {
    return (
      <div className="text-center py-12">
        <p className="text-text-muted">Customer not found.</p>
        <Button variant="text" onClick={onBack} className="mt-4">Back to Customers</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back button + header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-text-muted hover:text-text-main transition-colors mb-4"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back to Customers
        </button>

        <Card>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold text-xl shrink-0">
              {customer.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-display font-bold">{customer.name}</h1>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3 text-sm">
                <div>
                  <span className="text-text-light">Email: </span>
                  <span className="text-text-main">{customer.email ?? '-'}</span>
                </div>
                <div>
                  <span className="text-text-light">Phone: </span>
                  <span className="text-text-main">{customer.phone ?? '-'}</span>
                </div>
                <div>
                  <span className="text-text-light">Location: </span>
                  <span className="text-text-main">
                    {[customer.city, customer.state, customer.zip].filter(Boolean).join(', ') || '-'}
                  </span>
                </div>
                <div>
                  <span className="text-text-light">Member Since: </span>
                  <span className="text-text-main">{formatDate(customer.createdAt)}</span>
                </div>
                {customer.address && (
                  <div className="sm:col-span-2">
                    <span className="text-text-light">Address: </span>
                    <span className="text-text-main">{customer.address}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Policies */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card>
          <h2 className="text-lg font-display font-bold mb-4">
            Policies ({policies.length})
          </h2>
          {policies.length === 0 ? (
            <p className="text-sm text-text-muted">No policies found.</p>
          ) : (
            <div className="overflow-x-auto -mx-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Policy #</th>
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Type</th>
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Status</th>
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Premium</th>
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Valid</th>
                  </tr>
                </thead>
                <tbody>
                  {policies.map((policy) => (
                    <tr key={policy.id} className="border-b border-gray-50 last:border-0">
                      <td className="px-6 py-3 font-medium">{policy.policyNumber}</td>
                      <td className="px-6 py-3 text-text-muted capitalize">{policy.type}</td>
                      <td className="px-6 py-3">
                        <Badge variant={policyStatusVariant(policy.status)}>{policy.status}</Badge>
                      </td>
                      <td className="px-6 py-3">{formatCurrency(policy.premium / 100)}/{policy.premiumFrequency}</td>
                      <td className="px-6 py-3 text-text-muted">
                        {formatDate(policy.validFrom)} - {formatDate(policy.validUntil)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </motion.div>

      {/* Claims */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <Card>
          <h2 className="text-lg font-display font-bold mb-4">
            Claims ({claims.length})
          </h2>
          {claims.length === 0 ? (
            <p className="text-sm text-text-muted">No claims found.</p>
          ) : (
            <div className="overflow-x-auto -mx-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Claim #</th>
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Type</th>
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Status</th>
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Amount</th>
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Filed</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((claim) => (
                    <tr key={claim.id} className="border-b border-gray-50 last:border-0">
                      <td className="px-6 py-3 font-medium">{claim.claimNumber}</td>
                      <td className="px-6 py-3 text-text-muted capitalize">{claim.type}</td>
                      <td className="px-6 py-3">
                        <Badge variant={claimStatusVariant(claim.status)}>{claim.status}</Badge>
                      </td>
                      <td className="px-6 py-3">{formatCurrency(claim.amountClaimed / 100)}</td>
                      <td className="px-6 py-3 text-text-muted">{formatDate(claim.filedDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </motion.div>

      {/* Payments */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        <Card>
          <h2 className="text-lg font-display font-bold mb-4">
            Payments ({payments.length})
          </h2>
          {payments.length === 0 ? (
            <p className="text-sm text-text-muted">No payments found.</p>
          ) : (
            <div className="overflow-x-auto -mx-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Policy</th>
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Amount</th>
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Status</th>
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Due</th>
                    <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-b border-gray-50 last:border-0">
                      <td className="px-6 py-3 font-medium">{payment.policyName ?? payment.policyNumber ?? '-'}</td>
                      <td className="px-6 py-3">{formatCurrency(payment.amount / 100)}</td>
                      <td className="px-6 py-3">
                        <Badge variant={paymentStatusVariant(payment.status)}>{payment.status}</Badge>
                      </td>
                      <td className="px-6 py-3 text-text-muted">{formatDate(payment.dueDate)}</td>
                      <td className="px-6 py-3 text-text-muted">{payment.paidDate ? formatDate(payment.paidDate) : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  )
}
