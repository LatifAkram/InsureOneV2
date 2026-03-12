import { useDashboardStore } from '@/stores/dashboard.store.ts'
import { mockUser } from '@/constants/index.ts'

export default function TopHeader() {
  const toggleSidebar = useDashboardStore((s) => s.toggleSidebar)

  return (
    <header className="sticky top-0 z-[100] bg-white/80 backdrop-blur-xl border-b border-gray-100 px-6 py-3 flex items-center justify-between gap-4">
      <button
        className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 text-text-muted"
        onClick={toggleSidebar}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div className="flex-1 max-w-[360px] relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder="Search policies, claims, billing..."
          className="w-full pl-10 pr-12 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-text-light bg-white px-1.5 py-0.5 rounded border border-gray-200 font-mono">
          ⌘K
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-100 text-text-muted transition-colors">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        <div className="flex items-center gap-2.5 pl-3 border-l border-gray-100">
          <img src={mockUser.avatarUrl} alt="User" className="w-8 h-8 rounded-full object-cover" />
          <span className="text-sm font-medium hidden sm:inline">{mockUser.name}</span>
        </div>
      </div>
    </header>
  )
}
