export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  DASHBOARD_TAB: '/dashboard/:tab',
} as const

export const DASHBOARD_TABS = ['home', 'policies', 'billing', 'claims', 'quotes'] as const
export type DashboardTab = (typeof DASHBOARD_TABS)[number]
