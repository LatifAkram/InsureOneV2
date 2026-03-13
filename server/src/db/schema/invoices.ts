import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const invoices = sqliteTable('invoices', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  policyId: text('policy_id').notNull(),
  invoiceNumber: text('invoice_number').notNull().unique(),
  amount: integer('amount').notNull(),
  tax: integer('tax').default(0),
  total: integer('total').notNull(),
  dueDate: text('due_date').notNull(),
  paidDate: text('paid_date'),
  status: text('status', { enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'] }).notNull().default('sent'),
  items: text('items'), // JSON string
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
})
