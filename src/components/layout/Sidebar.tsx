import { useNavigate, useParams } from 'react-router-dom'
import Logo from '@/components/ui/Logo.tsx'
import { useDashboardStore } from '@/stores/dashboard.store.ts'
import { useAuthStore } from '@/stores/auth.store.ts'
import { useMediaQuery } from '@/hooks/index.ts'
import { cn } from '@/lib/cn.ts'
import { Home, Shield, FileText, CreditCard, LifeBuoy, LogOut, ChevronLeft, ChevronRight } from 'lucide-react'

const navItems = [
  {
    section: 'Overview',
    items: [
      {
        id: 'home', label: 'Home',
        icon: <Home className="w-5 h-5" />,
      },
    ],
  },
  {
    section: 'InsureOne Products',
    items: [
      {
        id: 'policies', label: 'Policy',
        icon: <Shield className="w-5 h-5" />,
      },
      {
        id: 'quotes', label: 'Quotes',
        icon: <FileText className="w-5 h-5" />,
      },
      {
        id: 'billing', label: 'Billing',
        icon: <CreditCard className="w-5 h-5" />,
      },
      {
        id: 'claims', label: 'Claim',
        icon: <LifeBuoy className="w-5 h-5" />,
      },
    ],
  },
]

export default function Sidebar() {
  const { tab } = useParams<{ tab: string }>()
  const navigate = useNavigate()
  const { sidebarOpen, sidebarMinimized, closeSidebar, toggleMinimize } = useDashboardStore()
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
          'fixed top-0 left-0 h-full bg-white/50 backdrop-blur-2xl border-r border-white/40 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-[999] flex flex-col transition-all duration-300',
          sidebarMinimized && !isMobile ? 'w-[80px]' : 'w-[260px]',
          'md:translate-x-0',
          isMobile && !sidebarOpen && '-translate-x-full'
        )}
      >
        <div className="p-5 border-b border-gray-50 flex items-center justify-center">
          <Logo size="sm" linkTo="/" hideText={sidebarMinimized && !isMobile} />
        </div>

        <nav className="flex-1 px-4 py-6 overflow-y-auto space-y-8 overflow-x-hidden">
          {navItems.map((section) => (
            <div key={section.section} className="flex flex-col gap-1">
              {(!sidebarMinimized || isMobile) && (
                <p className="px-2 mb-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">
                  {section.section}
                </p>
              )}
              {sidebarMinimized && !isMobile && (
                <div className="h-px w-8 mx-auto bg-gray-200/50 mb-4 mt-2" />
              )}
              {section.items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  title={sidebarMinimized && !isMobile ? item.label : undefined}
                  className={cn(
                    'w-full flex items-center px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 relative overflow-hidden group',
                    sidebarMinimized && !isMobile ? 'justify-center' : 'gap-3',
                    tab === item.id
                      ? 'text-purple-700 bg-white/60 shadow-sm border border-white/60'
                      : 'text-gray-500 hover:bg-white/40 hover:text-gray-900'
                  )}
                >
                  {tab === item.id && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-purple-500 rounded-r-full" />
                  )}
                  <span className={cn("relative z-10 p-1.5 rounded-lg transition-colors shrink-0", tab === item.id ? "bg-purple-100/50 text-purple-600" : "text-gray-400 group-hover:text-purple-500")}>
                    {item.icon}
                  </span>
                  {(!sidebarMinimized || isMobile) && (
                    <span className="relative z-10 whitespace-nowrap">{item.label}</span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-white/20 flex flex-col gap-2">
          {!isMobile && (
            <button
              onClick={toggleMinimize}
              className={cn(
                "w-full flex items-center px-3 py-2.5 rounded-xl text-sm font-medium text-text-muted hover:bg-purple-50/80 hover:text-purple-600 transition-all duration-300",
                sidebarMinimized ? "justify-center" : "gap-3"
              )}
            >
              <div className="shrink-0 p-1.5 rounded-lg">
                {sidebarMinimized ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
              </div>
              {!sidebarMinimized && <span>Collapse</span>}
            </button>
          )}
          <button
            onClick={handleLogout}
            title={sidebarMinimized && !isMobile ? 'Log Out' : undefined}
            className={cn(
              "w-full flex items-center px-3 py-2.5 rounded-xl text-sm font-medium text-text-muted hover:bg-red-50/80 hover:text-red-600 transition-all duration-300",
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
