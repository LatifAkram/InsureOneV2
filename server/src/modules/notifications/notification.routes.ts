import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from './notification.controller.js';

export const notificationRoutes = Router();

notificationRoutes.use(authMiddleware);

notificationRoutes.get('/', getNotifications);
notificationRoutes.put('/:id/read', markNotificationRead);
notificationRoutes.put('/read-all', markAllNotificationsRead);
