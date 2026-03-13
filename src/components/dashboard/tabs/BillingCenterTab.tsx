import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Button from '@/components/ui/Button.tsx'
import Modal from '@/components/ui/Modal.tsx'
import Input from '@/components/ui/Input.tsx'
import Select from '@/components/ui/Select.tsx'
import Spinner from '@/components/ui/Spinner.tsx'
import { billingApi } from '@/lib/api/billing.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { useNotificationStore } from '@/stores/notification.store.ts'
import { CreditCard, FileText, ChevronRight, X, Download, Printer } from 'lucide-react'
import type { Payment, PaymentMethod, Invoice } from '@/types/index.ts'

export default function BillingCenterTab() {
  const addNotification = useNotificationStore((s) => s.addNotification)

  const [upcomingPayments, setUpcomingPayments] = useState<Payment[]>([])
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [payingId, setPayingId] = useState<string | null>(null)
  const [addMethodOpen, setAddMethodOpen] = useState(false)
  const [addingMethod, setAddingMethod] = useState(false)
  const [paperlessEnabled, setPaperlessEnabled] = useState(false)
  const [togglingPaperless, setTogglingPaperless] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)

  const [newMethod, setNewMethod] = useState({
    type: 'credit',
    bankName: '',
    lastFourDigits: '',
    expiryMonth: '',
    expiryYear: '',
    nickname: '',
  })

  const fetchAll = async () => {
    try {
      setLoading(true)
      setError(null)
      const [paymentsRes, methodsRes, invoicesRes] = await Promise.all([
        billingApi.getUpcomingPayments(),
        billingApi.getPaymentMethods(),
        billingApi.getInvoices(),
      ])
      setUpcomingPayments(paymentsRes.payments)
      setPaymentMethods(methodsRes.paymentMethods)
      setInvoices(invoicesRes.invoices)
    } catch (err) {
      setError((err as Error).message || 'Failed to load billing data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  const handlePayNow = async (payment: Payment) => {
    const defaultMethod = paymentMethods.find((m) => m.isDefault)
    if (!defaultMethod) {
      addNotification('Please add a payment method first.')
      return
    }
    try {
      setPayingId(payment.id)
      await billingApi.makePayment(payment.id, defaultMethod.id)
      addNotification(`Payment of ${formatCurrency(payment.amount / 100)} completed successfully!`)
      await fetchAll()
    } catch (err) {
      addNotification(`Payment failed: ${(err as Error).message}`)
    } finally {
      setPayingId(null)
    }
  }

  const handleAddMethod = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setAddingMethod(true)
      await billingApi.addPaymentMethod({
        type: newMethod.type,
        bankName: newMethod.bankName,
        lastFourDigits: newMethod.lastFourDigits,
        expiryMonth: newMethod.expiryMonth ? Number(newMethod.expiryMonth) : undefined,
        expiryYear: newMethod.expiryYear ? Number(newMethod.expiryYear) : undefined,
        nickname: newMethod.nickname || undefined,
        isDefault: paymentMethods.length === 0,
      })
      addNotification('Payment method added successfully!')
      setAddMethodOpen(false)
      setNewMethod({ type: 'credit', bankName: '', lastFourDigits: '', expiryMonth: '', expiryYear: '', nickname: '' })
      await fetchAll()
    } catch (err) {
      addNotification(`Failed to add payment method: ${(err as Error).message}`)
    } finally {
      setAddingMethod(false)
    }
  }

  const handleSetDefault = async (id: string) => {
    try {
      await billingApi.updatePaymentMethod(id, { isDefault: true })
      await fetchAll()
    } catch (err) {
      addNotification(`Failed to update: ${(err as Error).message}`)
    }
  }

  const handleDeleteMethod = async (id: string) => {
    try {
      await billingApi.deletePaymentMethod(id)
      addNotification('Payment method removed.')
      await fetchAll()
    } catch (err) {
      addNotification(`Failed to remove: ${(err as Error).message}`)
    }
  }

  const handleTogglePaperless = async () => {
    try {
      setTogglingPaperless(true)
      const next = !paperlessEnabled
      await billingApi.togglePaperless(next)
      setPaperlessEnabled(next)
      addNotification(next ? 'Paperless billing enabled.' : 'Paperless billing disabled.')
    } catch (err) {
      addNotification(`Failed: ${(err as Error).message}`)
    } finally {
      setTogglingPaperless(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="md" className="text-purple-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 font-medium">{error}</p>
        <button onClick={fetchAll} className="mt-4 text-sm font-semibold text-purple-600">
          Retry
        </button>
      </div>
    )
  }

  const invoiceStatusBadge: Record<string, 'success' | 'warning' | 'error' | 'neutral' | 'info'> = {
    paid: 'success',
    sent: 'info',
    overdue: 'error',
    draft: 'neutral',
    cancelled: 'neutral',
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900">Billing</h1>
          <p className="text-gray-500 text-sm md:text-base mt-1">Invoices, payments, and billing schedules.</p>
        </div>
        <label className="inline-flex items-center gap-3 cursor-pointer">
          <span className="text-sm font-medium text-text-muted">Paperless Billing</span>
          <button
            onClick={handleTogglePaperless}
            disabled={togglingPaperless}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${paperlessEnabled ? 'bg-purple-600' : 'bg-gray-200'
              }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${paperlessEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
            />
          </button>
        </label>
      </div>

      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-white/60 backdrop-blur-2xl border-white/60 p-5 md:p-6">
          <h3 className="font-display text-lg font-bold text-gray-900 mb-4">Upcoming Payments</h3>
          {upcomingPayments.length === 0 ? (
            <p className="text-sm text-gray-500 py-2">No upcoming payments.</p>
          ) : (
            <div className="space-y-3">
              {upcomingPayments.map((payment) => (
                <div key={payment.id} className="group relative overflow-hidden bg-white hover:bg-white border border-gray-100/50 hover:border-purple-200 shadow-sm transition-all duration-300 rounded-2xl p-5">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/[0.02] to-blue-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase mb-1">Amount Due</p>
                      <p className="text-2xl font-mono font-bold tracking-tight text-gray-900">
                        {formatCurrency(payment.amount / 100)}
                      </p>
                    </div>
                    <div className="flex flex-col items-start md:items-end gap-1.5">
                      <Badge variant={payment.status === 'overdue' ? 'error' : 'warning'} className="shadow-sm">
                        {payment.status === 'overdue' ? 'Overdue' : `Due ${formatDate(payment.dueDate)}`}
                      </Badge>
                      <div className="text-left md:text-right mt-1">
                        <p className="text-sm font-semibold text-gray-800">
                          {payment.policyName}
                        </p>
                        <p className="text-xs text-gray-500 capitalize">{payment.type} Installment</p>
                      </div>
                    </div>
                  </div>
                  <div className="relative z-10 mt-4 pt-4 border-t border-gray-100">
                    <Button
                      onClick={() => handlePayNow(payment)}
                      loading={payingId === payment.id}
                      className="w-full md:w-auto px-6 !rounded-xl text-sm"
                    >
                      Pay Now
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="bg-white/60 backdrop-blur-2xl border-white/60 p-5 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold text-gray-900">Payment Methods</h3>
          </div>
          {paymentMethods.length === 0 ? (
            <p className="text-sm text-gray-500 py-2">No payment methods on file.</p>
          ) : (
            <div className="space-y-3">
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  className="bg-white border border-gray-100 hover:border-gray-200 transition-shadow duration-300 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 border border-purple-100 shrink-0">
                      <CreditCard size={20} className="stroke-[2]" />
                    </div>
                    <div>
                      <strong className="text-sm font-semibold text-gray-900 block">
                        {method.bankName} {method.type === 'credit' ? 'Credit' : method.type === 'debit' ? 'Debit' : method.type.toUpperCase()}
                      </strong>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Ends in &#8226;&#8226;&#8226;&#8226; {method.lastFourDigits}
                        {method.expiryMonth && method.expiryYear && (
                          <span className="ml-2">
                            Exp {String(method.expiryMonth).padStart(2, '0')}/{method.expiryYear}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {method.isDefault ? (
                      <Badge variant="neutral">Default</Badge>
                    ) : (
                      <button
                        onClick={() => handleSetDefault(method.id)}
                        className="text-xs font-semibold text-purple-600 hover:text-purple-700"
                      >
                        Set Default
                      </button>
                    )}
                    {!method.isDefault && (
                      <button
                        onClick={() => handleDeleteMethod(method.id)}
                        className="text-xs font-semibold text-red-500 hover:text-red-600"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          <button
            onClick={() => setAddMethodOpen(true)}
            className="w-full text-center text-sm font-semibold text-purple-600 mt-4 py-2 hover:text-purple-700"
          >
            + Add Payment Method
          </button>
        </Card>
      </motion.div>

      <div className="flex flex-col gap-4 mt-8 pb-12">
        <h3 className="font-display text-lg font-bold text-gray-900 mb-2">Invoice History</h3>
        {invoices.length === 0 ? (
          <p className="text-sm text-gray-500">No invoices yet.</p>
        ) : (
          <div className="space-y-3">
            {invoices.map((inv) => (
              <div
                key={inv.id}
                onClick={() => setSelectedInvoice(inv)}
                className="group bg-white/60 backdrop-blur-xl border border-white/60 hover:cursor-pointer hover:bg-white/90 hover:border-purple-200 hover:shadow-sm transition-all duration-300 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 relative overflow-hidden"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center text-gray-500 shadow-sm transition-transform group-hover:scale-105 duration-300 shrink-0">
                    <FileText size={18} className="stroke-[2]" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-gray-900">Invoice {inv.invoiceNumber}</h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-500">Amount: <span className="font-mono text-gray-900 font-medium">{formatCurrency(inv.total / 100)}</span></span>
                      <span className="text-gray-300">&bull;</span>
                      <span className="text-xs text-gray-500">Paid: {inv.paidDate ? formatDate(inv.paidDate) : '-'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right flex flex-col items-end">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Due</p>
                    <p className="text-xs font-semibold text-gray-700">{formatDate(inv.dueDate)}</p>
                  </div>
                  <Badge variant={invoiceStatusBadge[inv.status] || 'neutral'}>
                    {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                  </Badge>
                  <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-purple-100 group-hover:text-purple-600 transition-colors duration-300 ml-1">
                    <ChevronRight size={16} strokeWidth={2.5} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={addMethodOpen} onClose={() => setAddMethodOpen(false)} title="Add Payment Method">
        <form onSubmit={handleAddMethod} className="space-y-4">
          <Select
            label="Card Type"
            id="pm-type"
            value={newMethod.type}
            onChange={(e) => setNewMethod((p) => ({ ...p, type: e.target.value }))}
            options={[
              { value: 'credit', label: 'Credit Card' },
              { value: 'debit', label: 'Debit Card' },
              { value: 'ach', label: 'ACH / Bank Account' },
            ]}
            required
          />
          <Input
            label="Bank / Issuer Name"
            id="pm-bank"
            value={newMethod.bankName}
            onChange={(e) => setNewMethod((p) => ({ ...p, bankName: e.target.value }))}
            placeholder="e.g. Chase, Bank of America"
            required
          />
          <Input
            label="Last 4 Digits"
            id="pm-last4"
            value={newMethod.lastFourDigits}
            onChange={(e) => setNewMethod((p) => ({ ...p, lastFourDigits: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
            placeholder="1234"
            maxLength={4}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Expiry Month"
              id="pm-exp-month"
              type="number"
              min={1}
              max={12}
              value={newMethod.expiryMonth}
              onChange={(e) => setNewMethod((p) => ({ ...p, expiryMonth: e.target.value }))}
              placeholder="MM"
            />
            <Input
              label="Expiry Year"
              id="pm-exp-year"
              type="number"
              min={2024}
              max={2040}
              value={newMethod.expiryYear}
              onChange={(e) => setNewMethod((p) => ({ ...p, expiryYear: e.target.value }))}
              placeholder="YYYY"
            />
          </div>
          <Input
            label="Nickname (optional)"
            id="pm-nick"
            value={newMethod.nickname}
            onChange={(e) => setNewMethod((p) => ({ ...p, nickname: e.target.value }))}
            placeholder="e.g. Personal Card"
          />
          <Button type="submit" loading={addingMethod} className="w-full !rounded-xl">
            Add Payment Method
          </Button>
        </form>
      </Modal>

      {/* Invoice PDF-like Modal */}
      <AnimatePresence>
        {selectedInvoice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[2000] flex items-center justify-center p-4 md:p-8 overflow-y-auto"
            onClick={() => setSelectedInvoice(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gray-100 rounded-2xl shadow-2xl w-full max-w-4xl max-h-full overflow-hidden flex flex-col relative"
            >
              {/* Header Actions */}
              <div className="bg-gray-900 px-6 py-4 flex items-center justify-between text-white shrink-0">
                <div className="flex items-center gap-3">
                  <FileText size={20} className="text-gray-400" />
                  <span className="font-medium">Invoice {selectedInvoice.invoiceNumber}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="secondary" className="!bg-white/10 hover:!bg-white/20 !text-white !border-0 flex items-center gap-2 !py-2 !px-4 !rounded-lg !text-sm">
                    <Download size={16} />
                    <span className="hidden sm:inline">Download PDF</span>
                  </Button>
                  <Button variant="secondary" className="!bg-white/10 hover:!bg-white/20 !text-white !border-0 flex items-center gap-2 !py-2 !px-4 !rounded-lg !text-sm">
                    <Printer size={16} />
                    <span className="hidden sm:inline">Print</span>
                  </Button>
                  <div className="w-px h-6 bg-white/20 mx-1"></div>
                  <button onClick={() => setSelectedInvoice(null)} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* PDF Paper View */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex justify-center custom-scrollbar">
                <div className="bg-white shadow-xl w-full max-w-3xl min-h-[800px] p-8 sm:p-12 text-gray-800 font-sans relative">

                  {/* Watermark for paid status */}
                  {selectedInvoice.status === 'paid' && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-30deg] text-[80px] md:text-[120px] font-black text-green-500/10 pointer-events-none select-none uppercase tracking-widest z-0">
                      PAID
                    </div>
                  )}
                  {selectedInvoice.status === 'overdue' && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-30deg] text-[80px] md:text-[120px] font-black text-red-500/10 pointer-events-none select-none uppercase tracking-widest z-0">
                      OVERDUE
                    </div>
                  )}
                  {selectedInvoice.status === 'cancelled' && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-30deg] text-[80px] md:text-[120px] font-black text-gray-500/10 pointer-events-none select-none uppercase tracking-widest z-0">
                      CANCELLED
                    </div>
                  )}

                  <div className="relative z-10">
                    {/* Top Header */}
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-8 border-b-2 border-gray-900 pb-8 mb-8">
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-display font-bold text-xl">io</span>
                          </div>
                          <span className="font-display font-bold text-2xl text-gray-900 tracking-tight">InsureOne</span>
                        </div>
                        <p className="text-sm text-gray-500 leading-relaxed">
                          123 Insurance Blvd, Suite 400<br />
                          New York, NY 10001<br />
                          contact@insureone.com<br />
                          (800) 555-0199
                        </p>
                      </div>
                      <div className="sm:text-right">
                        <h1 className="text-4xl font-light tracking-widest text-gray-300 uppercase mb-4">Invoice</h1>
                        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                          <span className="text-gray-500 font-medium">Invoice No:</span>
                          <span className="font-semibold text-gray-900">{selectedInvoice.invoiceNumber}</span>

                          <span className="text-gray-500 font-medium">Issue Date:</span>
                          <span className="font-semibold text-gray-900">{formatDate(selectedInvoice.createdAt)}</span>

                          <span className="text-gray-500 font-medium">Due Date:</span>
                          <span className="font-semibold text-gray-900">{formatDate(selectedInvoice.dueDate)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Bill To */}
                    <div className="mb-12">
                      <p className="text-xs font-bold text-gray-400 tracking-wider uppercase mb-2">Billed To</p>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">Jane Doe</h3>
                      <p className="text-sm text-gray-500 leading-relaxed">
                        456 Client Road, Apt 2B<br />
                        San Francisco, CA 94107<br />
                        jane.doe@example.com
                      </p>
                    </div>

                    {/* Items Table */}
                    <div className="mb-8 border border-gray-200 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                          <tr>
                            <th className="py-4 px-6 font-semibold text-gray-600 uppercase tracking-wider text-xs">Description</th>
                            <th className="py-4 px-6 font-semibold text-gray-600 uppercase tracking-wider text-xs text-center">Period</th>
                            <th className="py-4 px-6 font-semibold text-gray-600 uppercase tracking-wider text-xs text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          <tr className="hover:bg-gray-50/50 transition-colors">
                            <td className="py-5 px-6">
                              <p className="font-semibold text-gray-900">Policy Premium</p>
                              <p className="text-gray-500 text-xs mt-1">Comprehensive Coverage</p>
                            </td>
                            <td className="py-5 px-6 text-center text-gray-600 font-medium">
                              {formatDate(selectedInvoice.createdAt)} - {formatDate(selectedInvoice.dueDate)}
                            </td>
                            <td className="py-5 px-6 text-right font-mono text-gray-900 font-medium">{formatCurrency(selectedInvoice.amount / 100)}</td>
                          </tr>
                          <tr className="hover:bg-gray-50/50 transition-colors">
                            <td className="py-5 px-6">
                              <p className="font-semibold text-gray-900">State Taxes & Fees</p>
                            </td>
                            <td className="py-5 px-6 text-center text-gray-600 font-medium">-</td>
                            <td className="py-5 px-6 text-right font-mono text-gray-900 font-medium">{formatCurrency(selectedInvoice.tax / 100)}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Totals */}
                    <div className="flex justify-end mb-16 border-t border-gray-200 pt-6 mt-6">
                      <div className="w-full sm:w-1/2 md:w-5/12 space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500 font-medium">Subtotal</span>
                          <span className="font-mono text-gray-900">{formatCurrency(selectedInvoice.amount / 100)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500 font-medium">State Taxes & Fees</span>
                          <span className="font-mono text-gray-900">{formatCurrency(selectedInvoice.tax / 100)}</span>
                        </div>
                        <div className="h-px bg-gray-200 my-4"></div>
                        <div className="flex justify-between items-center text-lg font-bold">
                          <span className="text-gray-900 text-base uppercase tracking-wider">Total Due</span>
                          <span className="font-mono text-purple-600 text-2xl">{formatCurrency(selectedInvoice.total / 100)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Footer/Notes */}
                    <div className="pt-8 flex flex-col sm:flex-row justify-between items-center sm:items-start gap-6 border-t-2 border-dashed border-gray-200">
                      <div className="flex-1 text-center sm:text-left">
                        <p className="text-xs font-bold text-gray-400 tracking-wider uppercase mb-2">Payment Instructions</p>
                        <p className="text-sm text-gray-500 leading-relaxed max-w-md mx-auto sm:mx-0">
                          Please make checks payable to InsureOne Inc. Include the invoice number on your check.
                          <br />For online payments, please use the button provided.
                        </p>
                      </div>
                      {selectedInvoice.status !== 'paid' && (
                        <div className="w-full sm:w-auto shrink-0 mt-4 sm:mt-0">
                          <Button
                            onClick={() => {/* Trigger payment flow */ }}
                            className="w-full sm:w-auto !px-8 !py-3.5 !rounded-xl bg-purple-600 hover:bg-purple-700 shadow-xl shadow-purple-600/30 text-white font-bold text-base transition-all hover:-translate-y-1"
                          >
                            Pay {formatCurrency(selectedInvoice.total / 100)} Now
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
