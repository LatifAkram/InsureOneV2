import { useNavigate, useParams } from 'react-router-dom'
import Logo from '@/components/ui/Logo.tsx'
import { useDashboardStore } from '@/stores/dashboard.store.ts'
import { useAuthStore } from '@/stores/auth.store.ts'
import { useMediaQuery } from '@/hooks/index.ts'
import { cn } from '@/lib/cn.ts'

const navItems = [
  {
    section: 'Overview',
    items: [
      {
        id: 'home', label: 'Home',
        icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>,
      },
    ],
  },
  {
    section: 'Guidewire Products',
    items: [
      {
        id: 'policies', label: 'PolicyCenter',
        icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
      },
      {
        id: 'billing', label: 'BillingCenter',
        icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>,
      },
      {
        id: 'claims', label: 'ClaimCenter',
        icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
      },
      {
        id: 'quotes', label: 'Quotes',
        icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
      },
    ],
  },
]

export default function Sidebar() {
  const { tab } = useParams<{ tab: string }>()
  const navigate = useNavigate()
  const { sidebarOpen, closeSidebar } = useDashboardStore()
  const logout = useAuthStore((s) => s.logout)
  const isMobile = useMediaQuery('(max-width: 767px)')

  const handleNav = (id: string) => {
    navigate(`/dashboard/${id}`)
    if (isMobile) closeSidebar()
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <>
      {sidebarOpen && isMobile && (
        <div className="fixed inset-0 bg-black/20 z-[998]" onClick={closeSidebar} />
      )}
      <aside
        className={cn(
          'fixed top-0 left-0 h-full w-[260px] bg-white border-r border-gray-100 z-[999] flex flex-col transition-transform duration-300',
          'md:translate-x-0',
          isMobile && !sidebarOpen && '-translate-x-full'
        )}
      >
        <div className="p-5 border-b border-gray-50">
          <Logo size="sm" linkTo="/" />
        </div>

        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          {navItems.map((section) => (
            <div key={section.section} className="mb-4">
              <p className="px-3 mb-2 text-[11px] font-semibold text-text-light uppercase tracking-wider">
                {section.section}
              </p>
              {section.items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                    tab === item.id
                      ? 'bg-purple-50 text-purple-600'
                      : 'text-text-muted hover:bg-gray-50 hover:text-text-main'
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-50">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-muted hover:bg-red-50 hover:text-red-500 transition-all duration-200"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
