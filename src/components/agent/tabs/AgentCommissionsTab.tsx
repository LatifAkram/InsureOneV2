import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import { agentApi } from '@/lib/api/agent.api.ts'
import { formatCurrency } from '@/lib/format.ts'

const Spinner = () => (
  <div className="flex items-center justify-center py-12">
    <span className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
  </div>
)

interface CommissionSummary {
  totalEarned: number
  pendingThisMonth: number
  ytd: number
}

interface CommissionEntry {
  month: string
  amount: number
}

export default function AgentCommissionsTab() {
  const [summary, setSummary] = useState<CommissionSummary | null>(null)
  const [commissions, setCommissions] = useState<CommissionEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [summaryRes, commissionsRes] = await Promise.all([
          agentApi.getCommissionSummary(),
          agentApi.getCommissions(),
        ])
        setSummary(summaryRes)
        setCommissions(commissionsRes.commissions)
      } catch (err) {
        console.error('Failed to load commissions:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <Spinner />

  const maxCommission = Math.max(...commissions.map((c) => c.amount), 1)

  const summaryCards = [
    {
      label: 'Total Earned',
      value: formatCurrency((summary?.totalEarned ?? 0) / 100),
      color: 'bg-green-50 text-green-600',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
    },
    {
      label: 'Pending This Month',
      value: formatCurrency((summary?.pendingThisMonth ?? 0) / 100),
      color: 'bg-yellow-50 text-yellow-600',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
    },
    {
      label: 'Year to Date',
      value: formatCurrency((summary?.ytd ?? 0) / 100),
      color: 'bg-purple-50 text-purple-600',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl font-display font-bold">Commissions</h1>
        <p className="text-text-muted mt-1">Track your earnings and commission history</p>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {summaryCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
          >
            <Card className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
                {card.icon}
              </div>
              <div>
                <p className="text-sm text-text-muted">{card.label}</p>
                <p className="text-xl font-bold">{card.value}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Card>
          <h2 className="text-lg font-display font-bold mb-6">Monthly Commission History</h2>
          {commissions.length === 0 ? (
            <p className="text-sm text-text-muted text-center py-8">No commission data available.</p>
          ) : (
            <div className="space-y-0">
              {/* Chart area */}
              <div className="flex items-end gap-2 h-[200px] px-2">
                {commissions.map((entry, i) => {
                  const height = maxCommission > 0 ? (entry.amount / maxCommission) * 100 : 0
                  return (
                    <motion.div
                      key={entry.month}
                      className="flex-1 flex flex-col items-center justify-end gap-1"
                      initial={{ opacity: 0, scaleY: 0 }}
                      animate={{ opacity: 1, scaleY: 1 }}
                      transition={{ duration: 0.4, delay: 0.4 + i * 0.05 }}
                      style={{ transformOrigin: 'bottom' }}
                    >
                      <span className="text-[10px] text-text-muted font-medium">
                        {formatCurrency(entry.amount / 100)}
                      </span>
                      <div
                        className="w-full max-w-[48px] bg-purple-500 rounded-t-md transition-all duration-300 hover:bg-purple-600 min-h-[4px]"
                        style={{ height: `${Math.max(height, 2)}%` }}
                        title={`${entry.month}: ${formatCurrency(entry.amount / 100)}`}
                      />
                    </motion.div>
                  )
                })}
              </div>
              {/* X-axis labels */}
              <div className="flex gap-2 px-2 mt-2 border-t border-gray-100 pt-2">
                {commissions.map((entry) => {
                  // Parse month label (e.g. "2026-01" -> "Jan")
                  const parts = entry.month.split('-')
                  const monthLabel = parts.length >= 2
                    ? new Date(parseInt(parts[0]), parseInt(parts[1]) - 1).toLocaleDateString('en-US', { month: 'short' })
                    : entry.month
                  return (
                    <div key={entry.month} className="flex-1 text-center text-[10px] text-text-light">
                      {monthLabel}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </Card>
      </motion.div>

      {/* Commission Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <Card className="p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-display font-bold">Commission Details</h2>
          </div>
          {commissions.length === 0 ? (
            <p className="text-sm text-text-muted text-center py-8">No commission records.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Month</th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-text-light uppercase tracking-wider">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {commissions.map((entry) => {
                    const parts = entry.month.split('-')
                    const monthLabel = parts.length >= 2
                      ? new Date(parseInt(parts[0]), parseInt(parts[1]) - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                      : entry.month
                    return (
                      <tr key={entry.month} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-medium">{monthLabel}</td>
                        <td className="px-6 py-4 text-right font-medium text-green-600">
                          {formatCurrency(entry.amount / 100)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-gray-200 bg-gray-50">
                    <td className="px-6 py-3 font-bold">Total</td>
                    <td className="px-6 py-3 text-right font-bold text-green-600">
                      {formatCurrency(commissions.reduce((sum, c) => sum + c.amount, 0) / 100)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  )
}
