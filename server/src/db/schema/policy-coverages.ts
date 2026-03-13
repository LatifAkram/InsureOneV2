import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const policyCoverages = sqliteTable('policy_coverages', {
  id: text('id').primaryKey(),
  policyId: text('policy_id').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  limitAmount: integer('limit_amount').default(0),
  deductibleAmount: integer('deductible_amount').default(0),
  isIncluded: integer('is_included', { mode: 'boolean' }).default(true),
})
