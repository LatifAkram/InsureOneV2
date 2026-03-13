import { sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const endorsements = sqliteTable('endorsements', {
  id: text('id').primaryKey(),
  policyId: text('policy_id').notNull(),
  requestedBy: text('requested_by').notNull(),
  type: text('type', { enum: ['add_coverage', 'remove_coverage', 'add_driver', 'remove_driver', 'add_vehicle', 'modify', 'cancel', 'renew', 'reinstate'] }).notNull(),
  description: text('description'),
  status: text('status', { enum: ['pending', 'approved', 'rejected'] }).notNull().default('pending'),
  effectiveDate: text('effective_date'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
  resolvedAt: text('resolved_at'),
  resolvedBy: text('resolved_by'),
})
