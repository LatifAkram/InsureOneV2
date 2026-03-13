import { useParams, Navigate } from 'react-router-dom'
import HomeTab from '@/components/dashboard/tabs/HomeTab.tsx'
import PolicyTab from '@/components/dashboard/tabs/PolicyCenterTab.tsx'
import BillingTab from '@/components/dashboard/tabs/BillingCenterTab.tsx'
import ClaimTab from '@/components/dashboard/tabs/ClaimCenterTab.tsx'
import QuotesTab from '@/components/dashboard/tabs/QuotesTab.tsx'
import { DASHBOARD_TABS, type DashboardTab } from '@/constants/routes.ts'

const tabComponents: Record<DashboardTab, React.ComponentType> = {
  home: HomeTab,
  policies: PolicyTab,
  billing: BillingTab,
  claims: ClaimTab,
  quotes: QuotesTab,
}

export default function DashboardPage() {
  const { tab } = useParams<{ tab: string }>()

  if (!tab || !DASHBOARD_TABS.includes(tab as DashboardTab)) {
    return <Navigate to="/dashboard/home" replace />
  }

  const TabComponent = tabComponents[tab as DashboardTab]
  return <TabComponent />
}
