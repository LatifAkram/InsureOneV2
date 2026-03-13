import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import {
  getSummary,
  getActivities,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from './dashboard.service.js';

export const summary = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await getSummary(req.userId!);
    res.status(200).json(data);
  },
);

export const activityFeed = asyncHandler(
  async (req: Request, res: Response) => {
    const limit = req.query.limit ? Number(req.query.limit) : 20;
    const data = await getActivities(req.userId!, limit);
    res.status(200).json({ activities: data });
  },
);

export const listNotifications = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await getNotifications(req.userId!);
    res.status(200).json({ notifications: data });
  },
);

export const readNotification = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await markNotificationRead(req.params.id as string, req.userId!);
    res.status(200).json(result);
  },
);

export const readAllNotifications = asyncHandler(
  async (req: Request, res: Response) => {
    await markAllNotificationsRead(req.userId!);
    res.status(200).json({ message: 'All notifications marked as read' });
  },
);
