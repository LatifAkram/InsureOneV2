import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const policies = sqliteTable('policies', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  agentId: text('agent_id'),
  type: text('type', { enum: ['auto', 'home', 'health', 'life', 'travel', 'bike', 'workers_comp'] }).notNull(),
  displayName: text('display_name').notNull(),
  policyNumber: text('policy_number').notNull().unique(),
  status: text('status', { enum: ['active', 'expired', 'pending', 'cancelled', 'lapsed'] }).notNull().default('active'),
  premium: integer('premium').notNull(), // cents
  premiumFrequency: text('premium_frequency', { enum: ['monthly', 'quarterly', 'yearly'] }).notNull().default('yearly'),
  deductible: integer('deductible').default(0),
  coverageLimit: integer('coverage_limit').default(0),
  validFrom: text('valid_from').notNull(),
  validUntil: text('valid_until').notNull(),
  autoRenew: integer('auto_renew', { mode: 'boolean' }).default(true),
  icon: text('icon'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
  updatedAt: text('updated_at').notNull().$defaultFn(() => new Date().toISOString()),
})
