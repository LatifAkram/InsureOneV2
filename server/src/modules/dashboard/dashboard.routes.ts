import { Router } from 'express';
import { authMiddleware, customerOnly } from '../../middleware/auth.middleware.js';
import {
  summary,
  activityFeed,
  listNotifications,
  readNotification,
  readAllNotifications,
} from './dashboard.controller.js';

export const dashboardRoutes = Router();

dashboardRoutes.use(authMiddleware, customerOnly);

dashboardRoutes.get('/summary', summary);
dashboardRoutes.get('/activities', activityFeed);
dashboardRoutes.get('/notifications', listNotifications);
dashboardRoutes.put('/notifications/read-all', readAllNotifications);
dashboardRoutes.put('/notifications/:id/read', readNotification);
