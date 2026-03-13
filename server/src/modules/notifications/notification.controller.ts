import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import {
  getUserNotifications,
  getAgentNotifications,
  markRead,
  markAllRead,
} from './notification.service.js';

export const getNotifications = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.jwtPayload!;

  if (role === 'agent') {
    const data = await getAgentNotifications(req.agentId!);
    res.json({ notifications: data });
  } else {
    const data = await getUserNotifications(req.userId!);
    res.json({ notifications: data });
  }
});

export const markNotificationRead = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.jwtPayload!;

  const notification = await markRead(
    req.params.id as string,
    role === 'customer' ? req.userId : undefined,
    role === 'agent' ? req.agentId : undefined,
  );

  res.json({ notification });
});

export const markAllNotificationsRead = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.jwtPayload!;

  await markAllRead(
    role === 'customer' ? req.userId : undefined,
    role === 'agent' ? req.agentId : undefined,
  );

  res.json({ message: 'All notifications marked as read' });
});
