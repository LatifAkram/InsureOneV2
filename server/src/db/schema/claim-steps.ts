import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const claimSteps = sqliteTable('claim_steps', {
  id: text('id').primaryKey(),
  claimId: text('claim_id').notNull(),
  label: text('label').notNull(),
  status: text('status', { enum: ['completed', 'active', 'pending'] }).notNull().default('pending'),
  completedAt: text('completed_at'),
  sortOrder: integer('sort_order').notNull().default(0),
})
