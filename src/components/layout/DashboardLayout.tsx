import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.tsx'
import TopHeader from './TopHeader.tsx'
import ChatbotFAB from '@/components/chatbot/ChatbotFAB.tsx'
import ChatbotPanel from '@/components/chatbot/ChatbotPanel.tsx'
import NotificationToast from '@/components/shared/NotificationToast.tsx'

export default function DashboardLayout() {
  return (
    <>
      <div className="fixed inset-0 -z-[2] pointer-events-none bg-[radial-gradient(circle_at_15%_10%,rgba(124,58,237,0.06)_0%,transparent_40%),radial-gradient(circle_at_85%_30%,rgba(59,130,246,0.05)_0%,transparent_40%)]" />
      <div className="min-h-screen flex">
        <Sidebar />
        <main className="flex-1 md:ml-[260px] flex flex-col min-h-screen">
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
