import { useEffect, useRef } from 'react'
import { useDashboardStore } from '@/stores/dashboard.store.ts'
import { useAuthStore } from '@/stores/auth.store.ts'
import { useNotificationsStore } from '@/stores/notifications.store.ts'
import { cn } from '@/lib/cn.ts'
import { Bell, Check, CheckCheck, Info, AlertTriangle, AlertCircle, CheckCircle2 } from 'lucide-react'

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString()
}

const typeIcon = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
}

const typeColors = {
  info: 'text-blue-500 bg-blue-50',
  success: 'text-emerald-500 bg-emerald-50',
  warning: 'text-amber-500 bg-amber-50',
  error: 'text-red-500 bg-red-50',
}

export default function TopHeader() {
  const toggleSidebar = useDashboardStore((s) => s.toggleSidebar)
  const user = useAuthStore((s) => s.user)
  const agent = useAuthStore((s) => s.agent)
  const displayName = user?.name || agent?.name || 'User'
  const avatarUrl =
    user?.avatarUrl ||
    agent?.avatarUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=8b5cf6&color=fff`

  const { notifications, unreadCount, isOpen, isLoading, togglePanel, closePanel, markRead, markAllRead, fetchNotifications } =
    useNotificationsStore()

  const panelRef = useRef<HTMLDivElement>(null)
  const bellRef = useRef<HTMLButtonElement>(null)

  // Fetch on mount
  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return
    function handleClick(e: MouseEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        bellRef.current &&
        !bellRef.current.contains(e.target as Node)
      ) {
        closePanel()
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [isOpen, closePanel])

  return (
    <header className="sticky top-4 mx-6 md:mx-8 z-[100] bg-white/60 backdrop-blur-2xl border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[20px] px-6 py-4 flex items-center justify-between gap-4 mb-6">
      <button
        className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 text-text-muted"
        onClick={toggleSidebar}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div className="flex-1 max-w-[480px] relative hidden md:block">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder="Search policies, claims, or ask AI..."
          className="w-full pl-12 pr-14 py-3 bg-white/50 backdrop-blur-md border border-white/60 rounded-2xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:bg-white shadow-inner transition-all duration-300 placeholder:text-gray-400"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <span className="text-[10px] font-bold text-gray-400 bg-gray-100/80 px-2 py-1 rounded-lg border border-gray-200/50 shadow-sm">
            ⌘K
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <button
            ref={bellRef}
            onClick={togglePanel}
            className={cn(
              'relative w-10 h-10 flex items-center justify-center rounded-xl transition-colors',
              isOpen ? 'bg-purple-50 text-purple-600' : 'hover:bg-gray-100 text-text-muted',
            )}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 shadow-sm">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notification Panel */}
          {isOpen && (
            <div
              ref={panelRef}
              className="absolute right-0 top-full mt-2 w-[380px] bg-white/95 backdrop-blur-2xl border border-gray-200/60 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.12)] overflow-hidden z-[200]"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-gray-900">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="bg-purple-100 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1.5 text-xs font-medium text-purple-600 hover:text-purple-700 transition-colors"
                  >
                    <CheckCheck size={14} />
                    Mark all read
                  </button>
                )}
              </div>

              {/* List */}
              <div className="max-h-[400px] overflow-y-auto">
                {isLoading && notifications.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="w-6 h-6 border-2 border-purple-300 border-t-purple-600 rounded-full animate-spin mx-auto" />
                    <p className="text-xs text-gray-400 mt-3">Loading...</p>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Bell size={20} className="text-gray-300" />
                    </div>
                    <p className="text-sm font-medium text-gray-400">No notifications</p>
                    <p className="text-xs text-gray-300 mt-1">You're all caught up!</p>
                  </div>
                ) : (
                  notifications.map((n) => {
                    const Icon = typeIcon[n.type]
                    return (
                      <button
                        key={n.id}
                        onClick={() => {
                          if (!n.read) markRead(n.id)
                        }}
                        className={cn(
                          'w-full flex items-start gap-3 px-5 py-3.5 text-left hover:bg-gray-50/80 transition-colors border-b border-gray-50 last:border-0',
                          !n.read && 'bg-purple-50/30',
                        )}
                      >
                        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5', typeColors[n.type])}>
                          <Icon size={15} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className={cn('text-sm truncate', n.read ? 'font-medium text-gray-700' : 'font-semibold text-gray-900')}>
                              {n.title}
                            </p>
                            {!n.read && <span className="w-2 h-2 bg-purple-500 rounded-full shrink-0" />}
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">{n.message}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[10px] font-medium text-gray-400">{timeAgo(n.createdAt)}</span>
                            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wider bg-gray-50 px-1.5 py-0.5 rounded">
                              {n.category}
                            </span>
                          </div>
                        </div>
                        {!n.read && (
                          <div className="shrink-0 mt-1 opacity-0 group-hover:opacity-100">
                            <Check size={14} className="text-gray-300" />
                          </div>
                        )}
                      </button>
                    )
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 pl-3 border-l border-gray-100">
          <img src={avatarUrl} alt="User" className="w-8 h-8 rounded-full object-cover" />
          <span className="text-sm font-medium hidden sm:inline">{displayName}</span>
        </div>
      </div>
    </header>
  )
}
