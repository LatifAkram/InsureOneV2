import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import { mockActivities } from '@/constants/index.ts'
import { useChatbotStore } from '@/stores/chatbot.store.ts'
import { cn } from '@/lib/cn.ts'

const stats = [
  {
    label: 'Active Policies', value: '3', trend: 'All active', trendType: 'success' as const,
    tab: 'policies', iconBg: 'bg-purple-50', iconColor: '#8b5cf6',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>,
  },
  {
    label: 'Next Payment', value: '$2,400', trend: 'Due Apr 1', trendType: 'warning' as const,
    tab: 'billing', iconBg: 'bg-blue-50', iconColor: '#3b82f6',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>,
  },
  {
    label: 'Open Claims', value: '1', trend: 'In Review', trendType: 'info' as const,
    tab: 'claims', iconBg: 'bg-green-50', iconColor: '#10b981',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  },
]

const dotColors: Record<string, string> = { purple: 'bg-purple-500', blue: 'bg-blue-500', green: 'bg-green-500' }

export default function HomeTab() {
  const navigate = useNavigate()
  const toggleChat = useChatbotStore((s) => s.toggleChat)

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Welcome back, John</h1>
          <p className="text-text-muted text-sm mt-1">Here's a summary of your Guidewire insurance portfolio today.</p>
        </div>
        <button
          onClick={toggleChat}
          className="inline-flex items-center gap-2 bg-text-main text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:-translate-y-0.5 hover:shadow-lg transition-all"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          Ask AI Agent
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.1 }}
          >
            <Card onClick={() => navigate(`/dashboard/${s.tab}`)} className="hover:shadow-hover">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', s.iconBg)} style={{ color: s.iconColor }}>
                {s.icon}
              </div>
              <div className="text-3xl font-display font-bold">{s.value}</div>
              <div className="text-sm text-text-muted mt-1">{s.label}</div>
              <div className="mt-3">
                <Badge variant={s.trendType}>{s.trend}</Badge>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-bold">Recent Activity</h3>
            <button className="text-sm font-semibold text-purple-600">View All</button>
          </div>
          <div className="space-y-0">
            {mockActivities.map((a, i) => (
              <div key={a.id} className="flex items-start gap-3 py-3 relative">
                <div className="flex flex-col items-center">
                  <div className={cn('w-2.5 h-2.5 rounded-full mt-1', dotColors[a.color])} />
                  {i < mockActivities.length - 1 && <div className="w-px flex-1 bg-gray-100 mt-1" />}
                </div>
                <div>
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-text-muted mt-0.5">{a.description} &bull; {a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="font-display font-bold mb-5">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'File Claim', bg: 'bg-red-50', color: '#ef4444', tab: 'claims', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg> },
              { label: 'Pay Bill', bg: 'bg-blue-50', color: '#3b82f6', tab: 'billing', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg> },
              { label: 'Talk to AI', bg: 'bg-purple-50', color: '#8b5cf6', tab: 'chat', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg> },
              { label: 'Get Quote', bg: 'bg-green-50', color: '#10b981', tab: 'quotes', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg> },
            ].map((action) => (
              <button
                key={action.label}
                onClick={() => action.tab === 'chat' ? toggleChat() : navigate(`/dashboard/${action.tab}`)}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 hover:shadow-sm transition-all"
              >
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', action.bg)}>
                  {action.icon}
                </div>
                <span className="text-sm font-medium">{action.label}</span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
