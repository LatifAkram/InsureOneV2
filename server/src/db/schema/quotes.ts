import { sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const quotes = sqliteTable('quotes', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  type: text('type', { enum: ['auto', 'home', 'health', 'life', 'travel', 'bike', 'workers_comp'] }).notNull(),
  status: text('status', { enum: ['draft', 'pending', 'ready', 'converted', 'expired'] }).notNull().default('draft'),
  profileData: text('profile_data'), // JSON string
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
  expiresAt: text('expires_at'),
})
