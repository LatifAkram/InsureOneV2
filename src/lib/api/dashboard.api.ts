import { api } from '../api-client.ts'
import type { Activity, Notification, DashboardSummary } from '@/types/index.ts'

export const dashboardApi = {
  getSummary(): Promise<DashboardSummary> {
    return api('/dashboard/summary')
  },

  getActivities(limit = 20): Promise<{ activities: Activity[] }> {
    return api(`/dashboard/activities?limit=${limit}`)
  },

  getNotifications(): Promise<{ notifications: Notification[] }> {
    return api('/dashboard/notifications')
  },

  markNotificationRead(id: string): Promise<void> {
    return api(`/dashboard/notifications/${id}/read`, { method: 'PUT' })
  },

  markAllNotificationsRead(): Promise<void> {
    return api('/dashboard/notifications/read-all', { method: 'PUT' })
  },
}
