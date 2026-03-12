import { create } from 'zustand'
import { nanoid } from 'nanoid'

export interface Notification {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

interface NotificationStore {
  notifications: Notification[]
  addNotification: (message: string, type?: 'success' | 'error' | 'info') => void
  removeNotification: (id: string) => void
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],

  addNotification: (message, type = 'success') => {
    const id = nanoid()
    set((s) => ({
      notifications: [...s.notifications, { id, message, type }],
    }))
    setTimeout(() => {
      set((s) => ({
        notifications: s.notifications.filter((n) => n.id !== id),
      }))
    }, 4000)
  },

  removeNotification: (id) => {
    set((s) => ({
      notifications: s.notifications.filter((n) => n.id !== id),
    }))
  },
}))
