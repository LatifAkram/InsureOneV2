import { create } from 'zustand'
import type { Notification } from '@/types/activity.ts'
import { api } from '@/lib/api-client.ts'

interface NotificationsStore {
  notifications: Notification[]
  unreadCount: number
  isLoading: boolean
  isOpen: boolean
  basePath: string
  setBasePath: (path: string) => void
  fetchNotifications: () => Promise<void>
  markRead: (id: string) => Promise<void>
  markAllRead: () => Promise<void>
  togglePanel: () => void
  closePanel: () => void
}

export const useNotificationsStore = create<NotificationsStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  isOpen: false,
  basePath: '/dashboard/notifications',

  setBasePath: (path: string) => set({ basePath: path }),

  togglePanel: () => {
    const { isOpen, notifications } = get()
    if (!isOpen && notifications.length === 0) get().fetchNotifications()
    set({ isOpen: !isOpen })
  },

  closePanel: () => set({ isOpen: false }),

  fetchNotifications: async () => {
    set({ isLoading: true })
    try {
      const { basePath } = get()
      const { notifications } = await api<{ notifications: Notification[] }>(basePath)
      set({
        notifications,
        unreadCount: notifications.filter((n) => !n.read).length,
        isLoading: false,
      })
    } catch {
      set({ isLoading: false })
    }
  },

  markRead: async (id: string) => {
    try {
      const { basePath } = get()
      await api(`${basePath}/${id}/read`, { method: 'PUT' })
      set((s) => {
        const updated = s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
        return { notifications: updated, unreadCount: updated.filter((n) => !n.read).length }
      })
    } catch {
      // silent
    }
  },

  markAllRead: async () => {
    try {
      const { basePath } = get()
      await api(`${basePath}/read-all`, { method: 'PUT' })
      set((s) => ({
        notifications: s.notifications.map((n) => ({ ...n, read: true })),
        unreadCount: 0,
      }))
    } catch {
      // silent
    }
  },
}))
