import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Spinner from '@/components/ui/Spinner.tsx'
import { useChatbotStore } from '@/stores/chatbot.store.ts'
import { useAuthStore } from '@/stores/auth.store.ts'
import { dashboardApi } from '@/lib/api/dashboard.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { cn } from '@/lib/cn.ts'
import type { DashboardSummary, Activity } from '@/types/index.ts'
import { Shield, CreditCard, FileText, Activity as ActivityIcon, ArrowRight, TrendingUp, ChevronRight } from 'lucide-react'
import AnimatedAgentIcon from '@/components/ui/AnimatedAgentIcon.tsx'
import { AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const dotColors: Record<string, string> = {
  purple: 'bg-purple-500',
  blue: 'bg-blue-500',
  green: 'bg-green-500',
  red: 'bg-red-500',
  yellow: 'bg-yellow-500',
}

const mockChartData = [
  { month: 'Oct', premium: 1250 },
  { month: 'Nov', premium: 1250 },
  { month: 'Dec', premium: 1320 },
  { month: 'Jan', premium: 1320 },
  { month: 'Feb', premium: 1450 },
  { month: 'Mar', premium: 1450 },
]

export default function HomeTab() {
  const navigate = useNavigate()
  const toggleChat = useChatbotStore((s) => s.toggleChat)
  const user = useAuthStore((s) => s.user)

  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        const [summaryRes, activitiesRes] = await Promise.all([
          dashboardApi.getSummary(),
          dashboardApi.getActivities(5),
        ])
        setSummary(summaryRes)
        setActivities(activitiesRes.activities)
      } catch (err) {
        setError((err as Error).message || 'Failed to load dashboard')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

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
        <button
          onClick={() => window.location.reload()}
          className="mt-4 text-sm font-semibold text-purple-600 hover:text-purple-700"
        >
          Retry
        </button>
      </div>
    )
  }

  const stats = [
    {
      label: 'Active Policies',
      value: String(summary?.activePolicies ?? 0),
      trend: 'All active',
      trendType: 'success' as const,
      tab: 'policies',
      iconBg: 'bg-gradient-to-br from-purple-500 to-indigo-600 shadow-purple-500/20',
      iconColor: '#fff',
      icon: <Shield size={20} strokeWidth={2} />,
    },
    {
      label: 'Next Payment',
      value: summary?.nextPayment
        ? formatCurrency(summary.nextPayment.amount / 100)
        : 'None',
      trend: summary?.nextPayment
        ? `Due ${formatDate(summary.nextPayment.dueDate)}`
        : 'No upcoming',
      trendType: (summary?.nextPayment ? 'warning' : 'neutral') as 'warning' | 'neutral',
      tab: 'billing',
      iconBg: 'bg-gradient-to-br from-blue-500 to-sky-600 shadow-blue-500/20',
      iconColor: '#fff',
      icon: <CreditCard size={20} strokeWidth={2} />,
    },
    {
      label: 'Open Claims',
      value: String(summary?.openClaims ?? 0),
      trend: summary?.openClaims ? 'In Review' : 'None open',
      trendType: (summary?.openClaims ? 'info' : 'success') as 'info' | 'success',
      tab: 'claims',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20',
      iconColor: '#fff',
      icon: <FileText size={20} strokeWidth={2} />,
    },
  ]

  const userName = user?.name?.split(' ')[0] ?? 'there'

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900 tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Welcome back, {userName}. Here is your compact portfolio summary.
          </p>
        </div>
        <button
          onClick={toggleChat}
          className="inline-flex items-center gap-2.5 bg-[#0a0a0a] text-white px-5 py-2 rounded-full text-sm font-semibold shadow-lg shadow-black/10 hover:shadow-black/20 hover:scale-105 transition-all duration-300 group ring-1 ring-white/10"
        >
          <AnimatedAgentIcon size={16} className="group-hover:scale-110 transition-transform" />
          <span>Ask AI Agent</span>
        </button>
      </div>

      {/* Top Summary Row (Compact Horizontal Layout) */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <Card className="bg-white/60 backdrop-blur-2xl border border-white/80 p-1 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-gray-200/50 shadow-sm rounded-2xl overflow-hidden">
          {stats.map((s, i) => (
            <div
              key={s.label}
              onClick={() => navigate(`/dashboard/${s.tab}`)}
              className="flex-1 px-5 py-4 flex items-center gap-4 cursor-pointer hover:bg-white/50 transition-colors group"
            >
              <div
                className={cn('w-12 h-12 rounded-full flex shrink-0 items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-500', s.iconBg)}
                style={{ color: s.iconColor }}
              >
                {s.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-gray-500 uppercase tracking-wider">{s.label}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  <h3 className="text-2xl font-display font-bold text-gray-900 truncate">{s.value}</h3>
                  <Badge variant={s.trendType} className="shadow-sm backdrop-blur-sm px-2 py-0.5 text-[10px]">
                    {s.trend}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section (2/3 width) - Detailed Financials */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }} className="lg:col-span-2 flex flex-col">
          <Card className="bg-white/60 backdrop-blur-2xl border border-white/80 p-6 flex flex-col flex-1 shadow-sm rounded-2xl">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <TrendingUp size={16} strokeWidth={2.5} />
                </div>
                <h3 className="font-display font-bold text-base text-gray-900">Premium Trends</h3>
              </div>
              <select className="text-xs font-medium border border-gray-200 rounded-lg px-2 py-1 bg-white/50 text-gray-600 outline-none cursor-pointer hover:bg-white transition-colors">
                <option>Last 6 Months</option>
                <option>Year to Date</option>
                <option>Last Year</option>
              </select>
            </div>
            <div className="h-[240px] w-full -ml-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPremium" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" opacity={0.5} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 500 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 500 }} tickFormatter={(val) => `$${val}`} dx={-10} />
                  <RechartsTooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)' }}
                    itemStyle={{ color: '#111827', fontWeight: 700, fontSize: '14px' }}
                    labelStyle={{ color: '#6b7280', fontSize: '12px', marginBottom: '4px' }}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, 'Premium']}
                  />
                  <Area type="monotone" dataKey="premium" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorPremium)" activeDot={{ r: 6, strokeWidth: 0, fill: '#4f46e5' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Quick Actions (1/3 width) - Dense Grid */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }} className="flex flex-col">
          <Card className="bg-white/60 backdrop-blur-2xl border border-white/80 p-6 flex flex-col flex-1 shadow-sm rounded-2xl">
            <h3 className="font-display font-bold text-base text-gray-900 mb-5">Quick Actions</h3>
            <div className="flex flex-col gap-3">
              {[
                {
                  label: 'File a Claim',
                  desc: 'Start a new report globally',
                  bg: 'bg-red-50 text-red-600 border-red-100',
                  iconBg: 'bg-red-100 text-red-600',
                  tab: 'claims',
                  icon: <FileText size={16} strokeWidth={2.5} />,
                },
                {
                  label: 'Pay Premium Bill',
                  desc: 'Settle outstanding balances',
                  bg: 'bg-blue-50 text-blue-600 border-blue-100',
                  iconBg: 'bg-blue-100 text-blue-600',
                  tab: 'billing',
                  icon: <CreditCard size={16} strokeWidth={2.5} />,
                },
                {
                  label: 'Start New Quote',
                  desc: 'Explore coverage options',
                  bg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
                  iconBg: 'bg-emerald-100 text-emerald-600',
                  tab: 'quotes',
                  icon: <ActivityIcon size={16} strokeWidth={2.5} />,
                },
              ].map((action) => (
                <button
                  key={action.label}
                  onClick={() => navigate(`/dashboard/${action.tab}`)}
                  className="group flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-transparent bg-white hover:shadow-md hover:ring-1 ring-black/5 transition-all duration-300 text-left"
                >
                  <div className={cn('w-10 h-10 rounded-lg flex shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-110', action.iconBg)}>
                    {action.icon}
                  </div>
                  <div className="flex-1">
                    <span className="block text-sm font-semibold text-gray-900 group-hover:text-purple-700 transition-colors">{action.label}</span>
                    <span className="block text-[11px] text-gray-500 mt-0.5">{action.desc}</span>
                  </div>
                  <ChevronRight size={16} className="text-gray-300 group-hover:text-purple-500 group-hover:translate-x-0.5 transition-all" />
                </button>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Recent Activity (Detailed Horizontal View) */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.3 }}>
        <Card className="bg-white/60 backdrop-blur-2xl border border-white/80 p-0 shadow-sm rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100/60 flex items-center justify-between bg-white/40">
            <h3 className="font-display font-bold text-base text-gray-900">Detailed Activity Log</h3>
            <button className="text-xs font-semibold text-purple-600 hover:text-purple-700 flex items-center gap-1 group bg-purple-50 px-3 py-1.5 rounded-full transition-colors">
              View Complete History <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          <div className="divide-y divide-gray-100/60 bg-white/20">
            {activities.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-sm font-medium text-gray-500">No recent activity found.</p>
              </div>
            ) : (
              activities.map((a) => (
                <div key={a.id} className="flex items-center gap-4 px-6 py-4 hover:bg-white/60 transition-colors cursor-pointer group">
                  <div className={cn('w-2 h-2 rounded-full shrink-0 ring-4 ring-transparent group-hover:ring-white/50 transition-all', dotColors[a.color] || 'bg-gray-400')} />
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4 items-center">
                    <div className="col-span-1 md:col-span-1">
                      <p className="text-sm font-semibold text-gray-900 group-hover:text-purple-700 transition-colors truncate">{a.title}</p>
                    </div>
                    <div className="col-span-1 md:col-span-1">
                      <p className="text-[13px] text-gray-500 truncate">
                        {a.description}
                      </p>
                    </div>
                    <div className="col-span-1 md:col-span-1 text-left md:text-right flex flex-row md:flex-col justify-between md:justify-center items-center md:items-end">
                      <Badge variant="neutral" className="text-[10px] bg-white">{a.type}</Badge>
                      <p className="text-[11px] font-medium text-gray-400 mt-0 md:mt-1 uppercase tracking-wider">
                        {formatDate(a.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
