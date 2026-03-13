import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  agentId: text('agent_id'),
  title: text('title').notNull(),
  message: text('message').notNull(),
  type: text('type', { enum: ['info', 'success', 'warning', 'error'] }).notNull().default('info'),
  category: text('category', { enum: ['policy', 'billing', 'claim', 'system'] }).default('system'),
  read: integer('read', { mode: 'boolean' }).default(false),
  actionUrl: text('action_url'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
})
