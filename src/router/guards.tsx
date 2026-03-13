import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth.store.ts'

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, role, loadProfile, user, agent } = useAuthStore()

  useEffect(() => {
    if (isAuthenticated && !user && !agent) {
      loadProfile()
    }
  }, [isAuthenticated])

  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (role === 'agent') return <Navigate to="/agent/home" replace />
  return <>{children}</>
}

export function AgentGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, role, loadProfile, agent } = useAuthStore()

  useEffect(() => {
    if (isAuthenticated && !agent) {
      loadProfile()
    }
  }, [isAuthenticated])

  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (role !== 'agent') return <Navigate to="/dashboard/home" replace />
  return <>{children}</>
}
