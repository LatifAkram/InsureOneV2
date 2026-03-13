import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import { agentApi } from '@/lib/api/agent.api.ts'
import { useAuthStore } from '@/stores/auth.store.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import type { Activity, Claim } from '@/types/index.ts'

interface AgentSummary {
  totalCustomers: number
  totalPolicies: number
  pendingClaims: number
  totalCommissions: number
}

const Spinner = () => (
  <div className="flex items-center justify-center py-12">
    <span className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
  </div>
)

export default function AgentHomeTab() {
  const agent = useAuthStore((s) => s.agent)
  const [summary, setSummary] = useState<AgentSummary | null>(null)
  const [activities, setActivities] = useState<Activity[]>([])
  const [pendingClaims, setPendingClaims] = useState<Claim[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [summaryRes, activitiesRes, claimsRes] = await Promise.all([
          agentApi.getSummary(),
          agentApi.getActivities(10),
          agentApi.getClaims({ status: 'reported' }),
        ])
        setSummary(summaryRes)
        setActivities(activitiesRes.activities)
        setPendingClaims(claimsRes.claims)
      } catch (err) {
        console.error('Failed to load agent dashboard:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <Spinner />

  const stats = [
    {
      label: 'Total Customers',
      value: summary?.totalCustomers ?? 0,
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Active Policies',
      value: summary?.totalPolicies ?? 0,
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      ),
      color: 'bg-green-50 text-green-600',
    },
    {
      label: 'Pending Claims',
      value: summary?.pendingClaims ?? 0,
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      ),
      color: 'bg-yellow-50 text-yellow-600',
    },
    {
      label: 'Total Commissions',
      value: formatCurrency((summary?.totalCommissions ?? 0) / 100),
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
      color: 'bg-purple-50 text-purple-600',
    },
  ]

  const claimStatusVariant = (status: string): 'success' | 'warning' | 'neutral' | 'info' => {
    switch (status) {
      case 'reported': return 'warning'
      case 'review': return 'info'
      case 'approved': case 'paid': return 'success'
      case 'denied': case 'closed': return 'neutral'
      default: return 'neutral'
    }
  }

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl font-display font-bold">
          Welcome back, {agent?.name ?? 'Agent'}
        </h1>
        <p className="text-text-muted mt-1">
          Here is an overview of your portfolio and pending tasks.
        </p>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
          >
            <Card className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-sm text-text-muted">{stat.label}</p>
                <p className="text-xl font-bold">{stat.value}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card>
            <h2 className="text-lg font-display font-bold mb-4">Recent Activity</h2>
            {activities.length === 0 ? (
              <p className="text-sm text-text-muted py-4">No recent activity.</p>
            ) : (
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {activities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                    <div
                      className="w-2 h-2 rounded-full mt-2 shrink-0"
                      style={{ backgroundColor: activity.color || '#8B5CF6' }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{activity.title}</p>
                      {activity.description && (
                        <p className="text-xs text-text-muted truncate">{activity.description}</p>
                      )}
                    </div>
                    <span className="text-xs text-text-light whitespace-nowrap">
                      {formatDate(activity.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </motion.div>

        {/* Pending Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Card>
            <h2 className="text-lg font-display font-bold mb-4">Pending Claims</h2>
            {pendingClaims.length === 0 ? (
              <p className="text-sm text-text-muted py-4">No pending claims to review.</p>
            ) : (
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {pendingClaims.map((claim) => (
                  <div key={claim.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{claim.claimNumber}</p>
                      <p className="text-xs text-text-muted">{claim.type} - {formatCurrency(claim.amountClaimed / 100)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={claimStatusVariant(claim.status)}>
                        {claim.status}
                      </Badge>
                      <span className="text-xs text-text-light">{formatDate(claim.filedDate)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
