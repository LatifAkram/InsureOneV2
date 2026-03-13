import { create } from 'zustand'

interface DashboardStore {
  sidebarOpen: boolean
  sidebarMinimized: boolean
  toggleSidebar: () => void
  closeSidebar: () => void
  toggleMinimize: () => void
}

export const useDashboardStore = create<DashboardStore>((set) => ({
  sidebarOpen: false,
  sidebarMinimized: false,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  closeSidebar: () => set({ sidebarOpen: false }),
  toggleMinimize: () => set((s) => ({ sidebarMinimized: !s.sidebarMinimized })),
}))
