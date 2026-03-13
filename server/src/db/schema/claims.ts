import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const claims = sqliteTable('claims', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  policyId: text('policy_id').notNull(),
  claimNumber: text('claim_number').notNull().unique(),
  type: text('type').notNull(),
  description: text('description'),
  incidentDate: text('incident_date'),
  incidentLocation: text('incident_location'),
  filedDate: text('filed_date').notNull(),
  amountClaimed: integer('amount_claimed').default(0),
  amountApproved: integer('amount_approved'),
  status: text('status', { enum: ['reported', 'review', 'estimation', 'approved', 'denied', 'paid', 'closed'] }).notNull().default('reported'),
  estimatedResolution: text('estimated_resolution'),
  assignedAgentId: text('assigned_agent_id'),
  adjusterName: text('adjuster_name'),
  repairShop: text('repair_shop'),
  rentalCoverage: text('rental_coverage'),
  settlementMethod: text('settlement_method'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
  updatedAt: text('updated_at').notNull().$defaultFn(() => new Date().toISOString()),
})
