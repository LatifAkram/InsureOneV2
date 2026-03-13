import { useNavigate, useParams } from 'react-router-dom'
import Logo from '@/components/ui/Logo.tsx'
import { useDashboardStore } from '@/stores/dashboard.store.ts'
import { useAuthStore } from '@/stores/auth.store.ts'
import { useMediaQuery } from '@/hooks/index.ts'
import { cn } from '@/lib/cn.ts'
import { Home, Users, Shield, Activity, CreditCard, DollarSign, LogOut, ChevronLeft, ChevronRight } from 'lucide-react'

const navItems = [
  {
    section: 'Overview',
    items: [
      { id: 'home', label: 'Home', icon: <Home className="w-5 h-5 shrink-0" /> },
    ],
  },
  {
    section: 'Management',
    items: [
      { id: 'customers', label: 'Customers', icon: <Users className="w-5 h-5 shrink-0" /> },
      { id: 'policies', label: 'Policies', icon: <Shield className="w-5 h-5 shrink-0" /> },
      { id: 'claims', label: 'Claims', icon: <Activity className="w-5 h-5 shrink-0" /> },
    ],
  },
  {
    section: 'Finance',
    items: [
      { id: 'billing', label: 'Billing', icon: <CreditCard className="w-5 h-5 shrink-0" /> },
      { id: 'commissions', label: 'Commissions', icon: <DollarSign className="w-5 h-5 shrink-0" /> },
    ],
  },
]

export default function AgentSidebar() {
  const { tab } = useParams<{ tab: string }>()
  const navigate = useNavigate()
  const { sidebarOpen, sidebarMinimized, closeSidebar, toggleMinimize } = useDashboardStore()
  const logout = useAuthStore((s) => s.logout)
  const isMobile = useMediaQuery('(max-width: 767px)')

  const handleNav = (id: string) => {
    navigate(`/agent/${id}`)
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
          'fixed top-0 left-0 h-full bg-white border-r border-gray-100 z-[999] flex flex-col transition-all duration-300',
          sidebarMinimized && !isMobile ? 'w-[80px]' : 'w-[260px]',
          'md:translate-x-0',
          isMobile && !sidebarOpen && '-translate-x-full'
        )}
      >
        <div className="p-5 border-b border-gray-50 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <Logo size="sm" linkTo="/agent/home" hideText={sidebarMinimized && !isMobile} />
            {(!sidebarMinimized || isMobile) && (
              <span className="text-[10px] font-semibold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                Agent
              </span>
            )}
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 overflow-y-auto overflow-x-hidden">
          {navItems.map((section) => (
            <div key={section.section} className="mb-4">
              {(!sidebarMinimized || isMobile) && (
                <p className="px-3 mb-2 text-[11px] font-semibold text-text-light uppercase tracking-wider whitespace-nowrap">
                  {section.section}
                </p>
              )}
              {sidebarMinimized && !isMobile && (
                <div className="h-px w-8 mx-auto bg-gray-100 mb-4 mt-2" />
              )}
              {section.items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  title={sidebarMinimized && !isMobile ? item.label : undefined}
                  className={cn(
                    'w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                    sidebarMinimized && !isMobile ? 'justify-center' : 'gap-3',
                    tab === item.id
                      ? 'bg-purple-50 text-purple-600'
                      : 'text-text-muted hover:bg-gray-50 hover:text-text-main'
                  )}
                >
                  {item.icon}
                  {(!sidebarMinimized || isMobile) && <span className="whitespace-nowrap">{item.label}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-50 flex flex-col gap-2">
          {!isMobile && (
            <button
              onClick={toggleMinimize}
              className={cn(
                "w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-text-muted hover:bg-gray-50 hover:text-text-main transition-all duration-200",
                sidebarMinimized ? "justify-center" : "gap-3"
              )}
            >
              {sidebarMinimized ? <ChevronRight size={20} className="shrink-0" /> : <ChevronLeft size={20} className="shrink-0" />}
              {!sidebarMinimized && <span>Collapse</span>}
            </button>
          )}
          <button
            onClick={handleLogout}
            title={sidebarMinimized && !isMobile ? 'Log Out' : undefined}
            className={cn(
              "w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-text-muted hover:bg-red-50 hover:text-red-500 transition-all duration-200",
              sidebarMinimized && !isMobile ? "justify-center" : "gap-3"
            )}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {(!sidebarMinimized || isMobile) && <span>Log Out</span>}
          </button>
        </div>
      </aside>
    </>
  )
}
