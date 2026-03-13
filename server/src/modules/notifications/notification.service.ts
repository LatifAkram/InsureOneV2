import { eq, and, desc } from 'drizzle-orm';
import { db } from '../../config/database.js';
import { notifications } from '../../db/schema/index.js';
import { genId } from '../../utils/id.js';
import { ApiError } from '../../utils/api-error.js';

export async function getUserNotifications(userId: string) {
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt));
}

export async function getAgentNotifications(agentId: string) {
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.agentId, agentId))
    .orderBy(desc(notifications.createdAt));
}

export async function markRead(
  notificationId: string,
  userId?: string,
  agentId?: string,
) {
  const [notif] = await db
    .select()
    .from(notifications)
    .where(eq(notifications.id, notificationId));

  if (!notif) throw ApiError.notFound('Notification not found');

  // Verify ownership
  if (userId && notif.userId !== userId) {
    throw ApiError.forbidden('Not your notification');
  }
  if (agentId && notif.agentId !== agentId) {
    throw ApiError.forbidden('Not your notification');
  }

  await db
    .update(notifications)
    .set({ read: true })
    .where(eq(notifications.id, notificationId));

  const [updated] = await db
    .select()
    .from(notifications)
    .where(eq(notifications.id, notificationId));
  return updated;
}

export async function markAllRead(userId?: string, agentId?: string) {
  if (userId) {
    await db
      .update(notifications)
      .set({ read: true })
      .where(and(eq(notifications.userId, userId), eq(notifications.read, false)));
  }
  if (agentId) {
    await db
      .update(notifications)
      .set({ read: true })
      .where(and(eq(notifications.agentId, agentId), eq(notifications.read, false)));
  }
}

export async function createNotification(data: {
  userId?: string;
  agentId?: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  category: 'policy' | 'billing' | 'claim' | 'system';
  actionUrl?: string;
}) {
  const id = genId();
  const ts = new Date().toISOString();

  await db.insert(notifications).values({
    id,
    userId: data.userId ?? null,
    agentId: data.agentId ?? null,
    title: data.title,
    message: data.message,
    type: data.type,
    category: data.category,
    read: false,
    actionUrl: data.actionUrl ?? null,
    createdAt: ts,
  });

  const [created] = await db.select().from(notifications).where(eq(notifications.id, id));
  return created;
}
