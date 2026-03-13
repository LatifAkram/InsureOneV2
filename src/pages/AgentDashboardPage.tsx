import { useParams, Navigate } from 'react-router-dom'
import AgentHomeTab from '@/components/agent/tabs/AgentHomeTab.tsx'
import AgentCustomersTab from '@/components/agent/tabs/AgentCustomersTab.tsx'
import AgentPoliciesTab from '@/components/agent/tabs/AgentPoliciesTab.tsx'
import AgentClaimsTab from '@/components/agent/tabs/AgentClaimsTab.tsx'
import AgentBillingTab from '@/components/agent/tabs/AgentBillingTab.tsx'
import AgentCommissionsTab from '@/components/agent/tabs/AgentCommissionsTab.tsx'
import { AGENT_TABS, type AgentTab } from '@/constants/routes.ts'

const tabComponents: Record<AgentTab, React.ComponentType> = {
  home: AgentHomeTab,
  customers: AgentCustomersTab,
  policies: AgentPoliciesTab,
  claims: AgentClaimsTab,
  billing: AgentBillingTab,
  commissions: AgentCommissionsTab,
}

export default function AgentDashboardPage() {
  const { tab } = useParams<{ tab: string }>()

  if (!tab || !AGENT_TABS.includes(tab as AgentTab)) {
    return <Navigate to="/agent/home" replace />
  }

  const TabComponent = tabComponents[tab as AgentTab]
  return <TabComponent />
}
