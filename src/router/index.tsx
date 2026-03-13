import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import LandingLayout from '@/components/layout/LandingLayout.tsx'
import DashboardLayout from '@/components/layout/DashboardLayout.tsx'
import AgentDashboardLayout from '@/components/agent/AgentDashboardLayout.tsx'
import { AuthGuard } from './guards.tsx'
import { AgentGuard } from './guards.tsx'

const LandingPage = lazy(() => import('@/pages/LandingPage.tsx'))
const LoginPage = lazy(() => import('@/pages/LoginPage.tsx'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage.tsx'))
const DashboardPage = lazy(() => import('@/pages/DashboardPage.tsx'))
const AgentDashboardPage = lazy(() => import('@/pages/AgentDashboardPage.tsx'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage.tsx'))

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-app">
          <span className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      {children}
    </Suspense>
  )
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingLayout />,
    children: [
      {
        index: true,
        element: (
          <SuspenseWrapper>
            <LandingPage />
          </SuspenseWrapper>
        ),
      },
    ],
  },
  {
    path: '/login',
    element: (
      <SuspenseWrapper>
        <LoginPage />
      </SuspenseWrapper>
    ),
  },
  {
    path: '/register',
    element: (
      <SuspenseWrapper>
        <RegisterPage />
      </SuspenseWrapper>
    ),
  },
  {
    path: '/dashboard',
    element: (
      <AuthGuard>
        <DashboardLayout />
      </AuthGuard>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard/home" replace /> },
      {
        path: ':tab',
        element: (
          <SuspenseWrapper>
            <DashboardPage />
          </SuspenseWrapper>
        ),
      },
    ],
  },
  {
    path: '/agent',
    element: (
      <AgentGuard>
        <AgentDashboardLayout />
      </AgentGuard>
    ),
    children: [
      { index: true, element: <Navigate to="/agent/home" replace /> },
      {
        path: ':tab',
        element: (
          <SuspenseWrapper>
            <AgentDashboardPage />
          </SuspenseWrapper>
        ),
      },
    ],
  },
  {
    path: '*',
    element: (
      <SuspenseWrapper>
        <NotFoundPage />
      </SuspenseWrapper>
    ),
  },
])
