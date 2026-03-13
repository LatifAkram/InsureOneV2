import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts'
import { Car, Home as HomeIcon, Heart, Plane, Shield, Briefcase, FileText, ChevronRight } from 'lucide-react'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Spinner from '@/components/ui/Spinner.tsx'
import { policiesApi } from '@/lib/api/policies.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { cn } from '@/lib/cn.ts'
import PolicyDetailView from './PolicyDetailView.tsx'
import type { Policy, PolicyStatus, PolicyType } from '@/types/index.ts'

const statusBadge: Record<PolicyStatus, 'success' | 'error' | 'warning' | 'neutral'> = {
  active: 'success',
  expired: 'error',
  pending: 'warning',
  cancelled: 'neutral',
  lapsed: 'error',
}

const typeLabels: Record<PolicyType, string> = {
  auto: 'Auto',
  health: 'Health',
  home: 'Home',
  travel: 'Travel',
  life: 'Life',
  bike: 'Bike',
  workers_comp: 'Workers Comp',
}

const typeIcons: Record<string, { bg: string, text: string, icon: React.ReactNode }> = {
  auto: { bg: 'from-purple-100 to-purple-50', text: 'text-purple-600', icon: <Car size={20} className="stroke-[2.5]" /> },
  health: { bg: 'from-green-100 to-green-50', text: 'text-green-600', icon: <Heart size={20} className="stroke-[2.5]" /> },
  home: { bg: 'from-blue-100 to-blue-50', text: 'text-blue-600', icon: <HomeIcon size={20} className="stroke-[2.5]" /> },
  travel: { bg: 'from-yellow-100 to-yellow-50', text: 'text-yellow-600', icon: <Plane size={20} className="stroke-[2.5]" /> },
  life: { bg: 'from-red-100 to-red-50', text: 'text-red-600', icon: <Shield size={20} className="stroke-[2.5]" /> },
  bike: { bg: 'from-orange-100 to-orange-50', text: 'text-orange-600', icon: <Briefcase size={20} className="stroke-[2.5]" /> },
  workers_comp: { bg: 'from-teal-100 to-teal-50', text: 'text-teal-600', icon: <FileText size={20} className="stroke-[2.5]" /> },
}

const financialData = [
  { month: 'Jan', premium: 1200 },
  { month: 'Feb', premium: 1250 },
  { month: 'Mar', premium: 1400 },
  { month: 'Apr', premium: 1350 },
  { month: 'May', premium: 1600 },
  { month: 'Jun', premium: 1550 },
  { month: 'Jul', premium: 1800 },
]

export default function PolicyCenterTab() {
  const [policies, setPolicies] = useState<Policy[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedPolicyId, setSelectedPolicyId] = useState<string | null>(null)
  const [filterType, setFilterType] = useState<string>('')
  const [filterStatus, setFilterStatus] = useState<string>('')

  const fetchPolicies = async () => {
    try {
      setLoading(true)
      setError(null)
      const filters: { type?: string; status?: string } = {}
      if (filterType) filters.type = filterType
      if (filterStatus) filters.status = filterStatus
      const res = await policiesApi.list(filters)
      setPolicies(res.policies)
    } catch (err) {
      setError((err as Error).message || 'Failed to load policies')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPolicies()
  }, [filterType, filterStatus])

  if (selectedPolicyId) {
    return (
      <PolicyDetailView
        policyId={selectedPolicyId}
        onBack={() => {
          setSelectedPolicyId(null)
          fetchPolicies()
        }}
      />
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 pb-12">
      <div className="mb-2">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900">Policies</h1>
        <p className="text-gray-500 text-sm md:text-base mt-1">Manage your active policies and track coverage performance.</p>
      </div>

      <Card className="p-6 bg-white/80 backdrop-blur-xl border border-white/40 shadow-sm rounded-2xl">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Premium Over Time</h2>
          <p className="text-sm text-gray-500">Your total monthly premium expenditure across all active policies.</p>
        </div>
        <div className="h-[250px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={financialData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPremium" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={(value) => `$${value}`} />
              <RechartsTooltip
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                formatter={(value: any) => [`$${value}`, 'Premium']}
              />
              <Area type="monotone" dataKey="premium" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorPremium)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white/30 backdrop-blur-2xl border border-white/50 p-2 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div className="flex flex-wrap gap-1 p-1 bg-white/50 rounded-xl shadow-inner border border-white/60">
          {['', 'auto', 'health', 'home', 'travel', 'life'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={cn(
                'px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 transform-gpu',
                filterType === t
                  ? 'bg-white text-purple-700 shadow-sm border border-white/80 scale-[1.02]'
                  : 'text-gray-500 hover:bg-white/40 hover:text-gray-900'
              )}
            >
              {t === '' ? 'All Types' : typeLabels[t as PolicyType] || t}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-white/50 rounded-xl shadow-inner border border-white/60">
          {['', 'active', 'pending', 'expired', 'cancelled'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={cn(
                'px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 transform-gpu',
                filterStatus === s
                  ? 'bg-white text-blue-700 shadow-sm border border-white/80 scale-[1.02]'
                  : 'text-gray-500 hover:bg-white/40 hover:text-gray-900'
              )}
            >
              {s === '' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size="md" className="text-purple-600" />
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <p className="text-red-500 font-medium">{error}</p>
          <button
            onClick={fetchPolicies}
            className="mt-4 text-sm font-semibold text-purple-600 hover:text-purple-700"
          >
            Retry
          </button>
        </div>
      ) : policies.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-text-muted">No policies found.</p>
        </Card>
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex flex-col gap-4">
            <AnimatePresence>
              {policies.map((policy) => {
                const iconConf = typeIcons[policy.type] || { bg: 'from-gray-100 to-gray-50', text: 'text-gray-500', icon: <FileText size={20} /> }
                return (
                  <motion.div
                    key={policy.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, height: 0 }}
                    onClick={() => setSelectedPolicyId(policy.id)}
                    className="group cursor-pointer bg-white/60 backdrop-blur-md border border-white/60 hover:bg-white/90 hover:border-purple-200/50 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 rounded-2xl p-4 flex flex-col md:flex-row items-center gap-4 relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/[0.02] to-blue-500/0 group-hover:via-purple-500/[0.04] transition-colors duration-300" />
                    <div className="flex items-center gap-4 flex-1 min-w-0 z-10 w-full">
                      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shadow-sm bg-gradient-to-br transition-transform group-hover:scale-105 duration-300', iconConf.bg, iconConf.text)}>
                        {iconConf.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-display font-semibold text-base text-gray-900 group-hover:text-purple-700 transition-colors truncate">
                          {policy.displayName}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-xs font-medium text-gray-500 bg-white/50 px-2 py-0.5 rounded border border-gray-100 line-clamp-1">{policy.policyNumber}</span>
                          <span className="text-xs text-gray-400">&bull;</span>
                          <span className="text-xs font-medium text-gray-500">Valid till {formatDate(policy.validUntil)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between w-full md:w-auto gap-6 z-10 px-2 md:px-0 mt-2 md:mt-0">
                      <div className="flex flex-col text-left md:text-right">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Premium</p>
                        <p className="font-mono font-bold text-base text-gray-900">
                          {formatCurrency(policy.premium / 100)}<span className="text-xs text-gray-400 tracking-normal ml-0.5 font-sans font-medium">/{policy.premiumFrequency === 'monthly' ? 'mo' : policy.premiumFrequency === 'quarterly' ? 'qtr' : 'yr'}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={statusBadge[policy.status] || 'neutral'} className="shadow-sm">
                          {policy.status.charAt(0).toUpperCase() + policy.status.slice(1)}
                        </Badge>
                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-purple-100 group-hover:text-purple-600 transition-colors duration-300">
                          <ChevronRight size={16} strokeWidth={2.5} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
