import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Button from '@/components/ui/Button.tsx'
import { mockPayments, mockPaymentMethods } from '@/constants/index.ts'
import { formatCurrency } from '@/lib/format.ts'

export default function BillingCenterTab() {
  const payment = mockPayments[0]
  const method = mockPaymentMethods[0]

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold">BillingCenter</h1>
        <p className="text-text-muted text-sm mt-1">Invoices, payments, and billing schedules.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <h3 className="font-display font-bold mb-4">Upcoming Payment</h3>
          <div className="bg-gray-50 rounded-xl p-5">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-sm text-text-muted">Amount Due</p>
                <p className="text-3xl font-display font-bold font-mono">{formatCurrency(payment.amount)}</p>
              </div>
              <Badge variant="warning">Due Apr 1, 2025</Badge>
            </div>
            <div className="border-t border-gray-200 pt-4 mt-4">
              <p className="text-sm"><strong>{payment.policyName}</strong> ({payment.policyNumber})</p>
              <p className="text-sm text-text-muted mt-1">Monthly Installment</p>
            </div>
            <Button className="w-full mt-4 !rounded-xl">Pay Now</Button>
          </div>
        </Card>

        <Card>
          <h3 className="font-display font-bold mb-4">Payment Methods</h3>
          <div className="border border-gray-100 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-text-muted">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" />
              </svg>
            </div>
            <div className="flex-1">
              <strong className="text-sm">{method.bankName} Credit Card</strong>
              <p className="text-sm text-text-muted">Ends in &bull;&bull;&bull;&bull; {method.lastFourDigits}</p>
            </div>
            <Badge variant="neutral">Default</Badge>
          </div>
          <button className="w-full text-center text-sm font-semibold text-purple-600 mt-4 py-2 hover:text-purple-700">
            + Add Payment Method
          </button>
        </Card>
      </div>
    </div>
  )
}
