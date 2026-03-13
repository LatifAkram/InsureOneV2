import { eq, and, desc, gte, sql } from 'drizzle-orm';
import { db } from '../../config/database.js';
import {
  payments,
  paymentMethods,
  invoices,
  activities,
  users,
} from '../../db/schema/index.js';
import { genId } from '../../utils/id.js';
import { ApiError } from '../../utils/api-error.js';
import type {
  ListPaymentsQuery,
  AddPaymentMethodBody,
  UpdatePaymentMethodBody,
} from './billing.validators.js';

// ---------- payments ----------

export async function getPaymentHistory(
  userId: string,
  filters: ListPaymentsQuery,
) {
  const conditions = [eq(payments.userId, userId)];

  if (filters.status) {
    conditions.push(eq(payments.status, filters.status));
  }
  if (filters.policyId) {
    conditions.push(eq(payments.policyId, filters.policyId));
  }
  if (filters.from) {
    conditions.push(gte(payments.dueDate, filters.from));
  }
  if (filters.to) {
    conditions.push(
      sql`${payments.dueDate} <= ${filters.to}`,
    );
  }

  return db
    .select()
    .from(payments)
    .where(and(...conditions))
    .orderBy(desc(payments.dueDate));
}

export async function getUpcomingPayments(userId: string) {
  const today = new Date().toISOString().split('T')[0]!;

  return db
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.userId, userId),
        eq(payments.status, 'pending'),
        gte(payments.dueDate, today),
      ),
    )
    .orderBy(payments.dueDate);
}

export async function makePayment(
  paymentId: string,
  userId: string,
  paymentMethodId: string,
) {
  const [payment] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.id, paymentId), eq(payments.userId, userId)));

  if (!payment) throw ApiError.notFound('Payment not found');

  if (payment.status === 'paid') {
    throw ApiError.badRequest('Payment has already been made');
  }

  // Verify payment method belongs to user
  const [method] = await db
    .select()
    .from(paymentMethods)
    .where(
      and(
        eq(paymentMethods.id, paymentMethodId),
        eq(paymentMethods.userId, userId),
      ),
    );

  if (!method) throw ApiError.notFound('Payment method not found');

  const now = new Date().toISOString();
  const transactionRef = `TXN-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  await db
    .update(payments)
    .set({
      status: 'paid',
      paidDate: now,
      paymentMethodId,
      transactionRef,
    })
    .where(eq(payments.id, paymentId));

  // Record activity
  await db.insert(activities).values({
    id: genId(),
    userId,
    entityType: 'payment',
    entityId: paymentId,
    title: 'Payment made',
    description: `Payment of $${(payment.amount / 100).toFixed(2)} processed successfully`,
    color: 'green',
  });

  const [updated] = await db
    .select()
    .from(payments)
    .where(eq(payments.id, paymentId));

  return updated;
}

// ---------- payment methods ----------

export async function getPaymentMethods(userId: string) {
  return db
    .select()
    .from(paymentMethods)
    .where(eq(paymentMethods.userId, userId));
}

export async function addPaymentMethod(
  userId: string,
  data: AddPaymentMethodBody,
) {
  // If setting as default, unset existing defaults
  if (data.isDefault) {
    await db
      .update(paymentMethods)
      .set({ isDefault: false })
      .where(eq(paymentMethods.userId, userId));
  }

  const id = genId();

  await db.insert(paymentMethods).values({
    id,
    userId,
    type: data.type,
    bankName: data.bankName,
    lastFourDigits: data.lastFourDigits,
    expiryMonth: data.expiryMonth ?? null,
    expiryYear: data.expiryYear ?? null,
    nickname: data.nickname ?? null,
    isDefault: data.isDefault ?? false,
    autoPayEnabled: data.autoPayEnabled ?? false,
  });

  const [created] = await db
    .select()
    .from(paymentMethods)
    .where(eq(paymentMethods.id, id));

  return created;
}

export async function updatePaymentMethod(
  methodId: string,
  userId: string,
  data: UpdatePaymentMethodBody,
) {
  const [method] = await db
    .select()
    .from(paymentMethods)
    .where(
      and(eq(paymentMethods.id, methodId), eq(paymentMethods.userId, userId)),
    );

  if (!method) throw ApiError.notFound('Payment method not found');

  // If setting as default, unset existing defaults
  if (data.isDefault) {
    await db
      .update(paymentMethods)
      .set({ isDefault: false })
      .where(eq(paymentMethods.userId, userId));
  }

  await db
    .update(paymentMethods)
    .set(data)
    .where(eq(paymentMethods.id, methodId));

  const [updated] = await db
    .select()
    .from(paymentMethods)
    .where(eq(paymentMethods.id, methodId));

  return updated;
}

export async function deletePaymentMethod(methodId: string, userId: string) {
  const [method] = await db
    .select()
    .from(paymentMethods)
    .where(
      and(eq(paymentMethods.id, methodId), eq(paymentMethods.userId, userId)),
    );

  if (!method) throw ApiError.notFound('Payment method not found');

  // Ensure it's not the only method
  const allMethods = await db
    .select()
    .from(paymentMethods)
    .where(eq(paymentMethods.userId, userId));

  if (allMethods.length <= 1) {
    throw ApiError.badRequest(
      'Cannot delete your only payment method. Add another method first.',
    );
  }

  await db.delete(paymentMethods).where(eq(paymentMethods.id, methodId));
}

// ---------- invoices ----------

export async function getInvoices(userId: string) {
  return db
    .select()
    .from(invoices)
    .where(eq(invoices.userId, userId))
    .orderBy(desc(invoices.dueDate));
}

export async function getInvoiceDetail(invoiceId: string, userId: string) {
  const [invoice] = await db
    .select()
    .from(invoices)
    .where(and(eq(invoices.id, invoiceId), eq(invoices.userId, userId)));

  if (!invoice) throw ApiError.notFound('Invoice not found');

  return invoice;
}

export async function downloadInvoice(invoiceId: string, userId: string) {
  const [invoice] = await db
    .select()
    .from(invoices)
    .where(and(eq(invoices.id, invoiceId), eq(invoices.userId, userId)));

  if (!invoice) throw ApiError.notFound('Invoice not found');

  return {
    filename: `${invoice.invoiceNumber}.pdf`,
    contentType: 'application/pdf',
    message: 'PDF generation is simulated. In production this would return a real PDF.',
    invoice,
  };
}

// ---------- paperless ----------

export async function togglePaperless(userId: string, enrolled: boolean) {
  await db
    .update(users)
    .set({ paperlessEnrolled: enrolled, updatedAt: new Date().toISOString() })
    .where(eq(users.id, userId));

  const [user] = await db
    .select({
      id: users.id,
      paperlessEnrolled: users.paperlessEnrolled,
    })
    .from(users)
    .where(eq(users.id, userId));

  return user;
}
