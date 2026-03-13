import { eq, and, desc, notInArray, gte, sql, count, sum } from 'drizzle-orm';
import { db } from '../../config/database.js';
import {
  policies,
  claims,
  payments,
  activities,
  notifications,
} from '../../db/schema/index.js';
import { ApiError } from '../../utils/api-error.js';

export async function getSummary(userId: string) {
  // Active policies count
  const [activePoliciesResult] = await db
    .select({ value: count() })
    .from(policies)
    .where(and(eq(policies.userId, userId), eq(policies.status, 'active')));

  // Total coverage (sum of coverage_limit for active policies)
  const [totalCoverageResult] = await db
    .select({ value: sum(policies.coverageLimit) })
    .from(policies)
    .where(and(eq(policies.userId, userId), eq(policies.status, 'active')));

  // Open claims (status not in closed, denied, paid)
  const [openClaimsResult] = await db
    .select({ value: count() })
    .from(claims)
    .where(
      and(
        eq(claims.userId, userId),
        notInArray(claims.status, ['closed', 'denied', 'paid']),
      ),
    );

  // Next payment — nearest upcoming pending payment
  const today = new Date().toISOString().split('T')[0]!;
  const [nextPayment] = await db
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.userId, userId),
        eq(payments.status, 'pending'),
        gte(payments.dueDate, today),
      ),
    )
    .orderBy(payments.dueDate)
    .limit(1);

  // Total premium (sum of active policy premiums)
  const [totalPremiumResult] = await db
    .select({ value: sum(policies.premium) })
    .from(policies)
    .where(and(eq(policies.userId, userId), eq(policies.status, 'active')));

  return {
    activePolicies: activePoliciesResult?.value ?? 0,
    totalCoverage: Number(totalCoverageResult?.value ?? 0),
    openClaims: openClaimsResult?.value ?? 0,
    nextPayment: nextPayment ?? null,
    totalPremium: Number(totalPremiumResult?.value ?? 0),
  };
}

export async function getActivities(userId: string, limit = 20) {
  return db
    .select()
    .from(activities)
    .where(eq(activities.userId, userId))
    .orderBy(desc(activities.createdAt))
    .limit(limit);
}

export async function getNotifications(userId: string) {
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt));
}

export async function markNotificationRead(
  notificationId: string,
  userId: string,
) {
  const [notification] = await db
    .select()
    .from(notifications)
    .where(
      and(
        eq(notifications.id, notificationId),
        eq(notifications.userId, userId),
      ),
    );

  if (!notification) throw ApiError.notFound('Notification not found');

  await db
    .update(notifications)
    .set({ read: true })
    .where(eq(notifications.id, notificationId));

  return { id: notificationId, read: true };
}

export async function markAllNotificationsRead(userId: string) {
  await db
    .update(notifications)
    .set({ read: true })
    .where(eq(notifications.userId, userId));
}
