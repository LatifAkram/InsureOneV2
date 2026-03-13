import { Router } from 'express'
import { authRoutes } from '../modules/auth/auth.routes.js'
import { policyRoutes } from '../modules/policies/policy.routes.js'
import { claimRoutes } from '../modules/claims/claim.routes.js'
import { billingRoutes } from '../modules/billing/billing.routes.js'
import { quoteRoutes } from '../modules/quotes/quote.routes.js'
import { dashboardRoutes } from '../modules/dashboard/dashboard.routes.js'
import { agentRoutes } from '../modules/agent/agent.routes.js'
import { notificationRoutes } from '../modules/notifications/notification.routes.js'
import { chatRoutes } from '../modules/chat/chat.routes.js'

export const v1Router = Router()

v1Router.use('/auth', authRoutes)
v1Router.use('/policies', policyRoutes)
v1Router.use('/claims', claimRoutes)
v1Router.use('/billing', billingRoutes)
v1Router.use('/quotes', quoteRoutes)
v1Router.use('/dashboard', dashboardRoutes)
v1Router.use('/agent', agentRoutes)
v1Router.use('/notifications', notificationRoutes)
v1Router.use('/chat', chatRoutes)
