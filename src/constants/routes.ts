export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  DASHBOARD_TAB: '/dashboard/:tab',
  AGENT_DASHBOARD: '/agent',
  AGENT_DASHBOARD_TAB: '/agent/:tab',
} as const

export const DASHBOARD_TABS = ['home', 'policies', 'billing', 'claims', 'quotes'] as const
export type DashboardTab = (typeof DASHBOARD_TABS)[number]

export const AGENT_TABS = ['home', 'customers', 'policies', 'claims', 'billing', 'commissions'] as const
export type AgentTab = (typeof AGENT_TABS)[number]
