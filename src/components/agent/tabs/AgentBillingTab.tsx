import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Button from '@/components/ui/Button.tsx'
import Input from '@/components/ui/Input.tsx'
import Modal from '@/components/ui/Modal.tsx'
import Textarea from '@/components/ui/Textarea.tsx'
import { agentApi } from '@/lib/api/agent.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import type { User, Payment, Invoice } from '@/types/index.ts'

const Spinner = () => (
  <div className="flex items-center justify-center py-12">
    <span className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
  </div>
)

const paymentStatusVariant = (status: string): 'success' | 'warning' | 'neutral' | 'info' => {
  switch (status) {
    case 'paid': return 'success'
    case 'pending': return 'warning'
    case 'overdue': case 'failed': return 'warning'
    case 'refunded': return 'info'
    default: return 'neutral'
  }
}

const invoiceStatusVariant = (status: string): 'success' | 'warning' | 'neutral' | 'info' => {
  switch (status) {
    case 'paid': return 'success'
    case 'sent': return 'info'
    case 'overdue': return 'warning'
    case 'draft': case 'cancelled': return 'neutral'
    default: return 'neutral'
  }
}

export default function AgentBillingTab() {
  const [searchInput, setSearchInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [customers, setCustomers] = useState<User[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null)
  const [payments, setPayments] = useState<Payment[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [dataLoading, setDataLoading] = useState(false)

  // Refund modal
  const [showRefundModal, setShowRefundModal] = useState(false)
  const [refundPaymentId, setRefundPaymentId] = useState<string | null>(null)
  const [refundReason, setRefundReason] = useState('')
  const [refundLoading, setRefundLoading] = useState(false)

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => setSearchTerm(searchInput), 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  const searchCustomers = useCallback(async (term: string) => {
    if (!term.trim()) {
      setCustomers([])
      return
    }
    setSearchLoading(true)
    try {
      const res = await agentApi.getCustomers({ search: term, limit: 10 })
      setCustomers(res.customers)
    } catch (err) {
      console.error('Failed to search customers:', err)
    } finally {
      setSearchLoading(false)
    }
  }, [])

  useEffect(() => {
    searchCustomers(searchTerm)
  }, [searchTerm, searchCustomers])

  const selectCustomer = async (customer: User) => {
    setSelectedCustomer(customer)
    setCustomers([])
    setSearchInput(customer.name)
    setDataLoading(true)
    try {
      const [paymentsRes, invoicesRes] = await Promise.all([
        agentApi.getCustomerPayments(customer.id),
        agentApi.getCustomerInvoices(customer.id),
      ])
      setPayments(paymentsRes.payments)
      setInvoices(invoicesRes.invoices)
    } catch (err) {
      console.error('Failed to load billing data:', err)
    } finally {
      setDataLoading(false)
    }
  }

  const openRefundModal = (paymentId: string) => {
    setRefundPaymentId(paymentId)
    setRefundReason('')
    setShowRefundModal(true)
  }

  const handleRefund = async () => {
    if (!refundPaymentId) return
    setRefundLoading(true)
    try {
      await agentApi.refundPayment(refundPaymentId, refundReason || undefined)
      setShowRefundModal(false)
      // Refresh payments
      if (selectedCustomer) {
        const res = await agentApi.getCustomerPayments(selectedCustomer.id)
        setPayments(res.payments)
      }
    } catch (err) {
      console.error('Failed to process refund:', err)
    } finally {
      setRefundLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl font-display font-bold">Billing</h1>
        <p className="text-text-muted mt-1">View customer payments and invoices</p>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="relative max-w-md"
      >
        <Input
          label="Search Customer"
          placeholder="Search by name, email, or phone..."
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value)
            if (selectedCustomer) setSelectedCustomer(null)
          }}
        />
        {/* Search Dropdown */}
        {customers.length > 0 && !selectedCustomer && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-10 max-h-[240px] overflow-y-auto">
            {customers.map((customer) => (
              <button
                key={customer.id}
                onClick={() => selectCustomer(customer)}
                className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0"
              >
                <p className="text-sm font-medium">{customer.name}</p>
                <p className="text-xs text-text-muted">{customer.email ?? customer.phone ?? ''}</p>
              </button>
            ))}
          </div>
        )}
        {searchLoading && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-10 p-4 text-center">
            <span className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin inline-block" />
          </div>
        )}
      </motion.div>

      {/* Customer billing data */}
      {selectedCustomer && (
        <>
          {dataLoading ? (
            <Spinner />
          ) : (
            <div className="space-y-6">
              {/* Customer info banner */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <Card className="bg-purple-50 border-purple-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold">
                      {selectedCustomer.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">{selectedCustomer.name}</p>
                      <p className="text-sm text-text-muted">{selectedCustomer.email ?? selectedCustomer.phone ?? ''}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>

              {/* Payments */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                <Card>
                  <h2 className="text-lg font-display font-bold mb-4">Payments ({payments.length})</h2>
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
                            <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Action</th>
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
                              <td className="px-6 py-3">
                                {payment.status === 'paid' && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => openRefundModal(payment.id)}
                                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                  >
                                    Refund
                                  </Button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </motion.div>

              {/* Invoices */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                <Card>
                  <h2 className="text-lg font-display font-bold mb-4">Invoices ({invoices.length})</h2>
                  {invoices.length === 0 ? (
                    <p className="text-sm text-text-muted">No invoices found.</p>
                  ) : (
                    <div className="overflow-x-auto -mx-6">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-100">
                            <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Invoice #</th>
                            <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Amount</th>
                            <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Tax</th>
                            <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Total</th>
                            <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Status</th>
                            <th className="text-left px-6 py-2 text-xs font-semibold text-text-light uppercase">Due</th>
                          </tr>
                        </thead>
                        <tbody>
                          {invoices.map((invoice) => (
                            <tr key={invoice.id} className="border-b border-gray-50 last:border-0">
                              <td className="px-6 py-3 font-medium">{invoice.invoiceNumber}</td>
                              <td className="px-6 py-3">{formatCurrency(invoice.amount / 100)}</td>
                              <td className="px-6 py-3 text-text-muted">{formatCurrency(invoice.tax / 100)}</td>
                              <td className="px-6 py-3 font-medium">{formatCurrency(invoice.total / 100)}</td>
                              <td className="px-6 py-3">
                                <Badge variant={invoiceStatusVariant(invoice.status)}>{invoice.status}</Badge>
                              </td>
                              <td className="px-6 py-3 text-text-muted">{formatDate(invoice.dueDate)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </motion.div>
            </div>
          )}
        </>
      )}

      {!selectedCustomer && !searchLoading && searchTerm === '' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="text-center py-12">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto text-text-light mb-4">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <p className="text-text-muted">Search for a customer to view their billing information.</p>
          </Card>
        </motion.div>
      )}

      {/* Refund Modal */}
      <Modal isOpen={showRefundModal} onClose={() => setShowRefundModal(false)} title="Process Refund">
        <div className="space-y-4">
          <p className="text-sm text-text-muted">
            Are you sure you want to process a refund for this payment? This action cannot be undone.
          </p>
          <Textarea
            label="Reason (optional)"
            placeholder="Enter reason for refund..."
            value={refundReason}
            onChange={(e) => setRefundReason(e.target.value)}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowRefundModal(false)}>Cancel</Button>
            <Button
              variant="secondary"
              loading={refundLoading}
              onClick={handleRefund}
              className="bg-red-600 hover:bg-red-700"
            >
              Process Refund
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
