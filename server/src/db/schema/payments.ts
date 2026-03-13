import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const payments = sqliteTable('payments', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  policyId: text('policy_id').notNull(),
  invoiceId: text('invoice_id'),
  amount: integer('amount').notNull(), // cents
  dueDate: text('due_date').notNull(),
  paidDate: text('paid_date'),
  type: text('type', { enum: ['monthly', 'quarterly', 'annual', 'one_time'] }).notNull().default('monthly'),
  status: text('status', { enum: ['paid', 'pending', 'overdue', 'failed', 'refunded'] }).notNull().default('pending'),
  paymentMethodId: text('payment_method_id'),
  transactionRef: text('transaction_ref'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
})
