import { sqliteTable, text, real } from 'drizzle-orm/sqlite-core'

export const agents = sqliteTable('agents', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  avatarUrl: text('avatar_url'),
  licenseNumber: text('license_number'),
  licenseState: text('license_state'),
  region: text('region'),
  agencyName: text('agency_name'),
  phone: text('phone'),
  commissionRate: real('commission_rate').default(0.1),
  status: text('status', { enum: ['active', 'inactive'] }).notNull().default('active'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
})
