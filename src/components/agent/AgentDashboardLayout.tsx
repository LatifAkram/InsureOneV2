import { Outlet } from 'react-router-dom'
import AgentSidebar from './AgentSidebar.tsx'
import AgentTopHeader from './AgentTopHeader.tsx'
import NotificationToast from '@/components/shared/NotificationToast.tsx'
import { useDashboardStore } from '@/stores/dashboard.store.ts'
import { cn } from '@/lib/cn.ts'

export default function AgentDashboardLayout() {
  const sidebarMinimized = useDashboardStore((s) => s.sidebarMinimized)
  return (
    <>
      <div className="fixed inset-0 -z-[2] pointer-events-none bg-[radial-gradient(circle_at_15%_10%,rgba(124,58,237,0.06)_0%,transparent_40%),radial-gradient(circle_at_85%_30%,rgba(59,130,246,0.05)_0%,transparent_40%)]" />
      <div className="min-h-screen flex">
        <AgentSidebar />
        <main className={cn("flex-1 flex flex-col min-h-screen transition-all duration-300", sidebarMinimized ? "md:ml-[80px]" : "md:ml-[260px]")}>
          <AgentTopHeader />
          <div className="flex-1 overflow-y-auto p-6 md:p-8">
            <Outlet />
          </div>
        </main>
      </div>
      <NotificationToast />
    </>
  )
}
