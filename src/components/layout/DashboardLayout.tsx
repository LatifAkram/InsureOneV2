import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.tsx'
import TopHeader from './TopHeader.tsx'
import ChatbotFAB from '@/components/chatbot/ChatbotFAB.tsx'
import ChatbotPanel from '@/components/chatbot/ChatbotPanel.tsx'
import NotificationToast from '@/components/shared/NotificationToast.tsx'

import { useDashboardStore } from '@/stores/dashboard.store.ts'
import { cn } from '@/lib/cn.ts'

export default function DashboardLayout() {
  const sidebarMinimized = useDashboardStore((s) => s.sidebarMinimized)
  return (
    <>
      <div className="fixed inset-0 -z-[3] bg-app" />
      <div className="fixed top-[-10%] left-[-5%] w-[50%] h-[50%] rounded-full bg-purple-400/20 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-5%] w-[50%] h-[50%] rounded-full bg-blue-400/20 blur-[120px] pointer-events-none" />
      <div className="fixed inset-0 -z-[1] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
      <div className="min-h-screen flex selection:bg-purple-200 selection:text-purple-900 overflow-hidden">
        <Sidebar />
        <main className={cn("flex-1 flex flex-col min-h-screen transition-all duration-300", sidebarMinimized ? "md:ml-[80px]" : "md:ml-[260px]")}>
          <TopHeader />
          <div className="flex-1 overflow-y-auto p-6 md:p-8">
            <Outlet />
          </div>
        </main>
      </div>
      <ChatbotFAB />
      <ChatbotPanel />
      <NotificationToast />
    </>
  )
}
