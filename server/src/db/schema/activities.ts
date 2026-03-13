import { sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const activities = sqliteTable('activities', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  agentId: text('agent_id'),
  entityType: text('entity_type'),
  entityId: text('entity_id'),
  title: text('title').notNull(),
  description: text('description'),
  color: text('color', { enum: ['purple', 'blue', 'green', 'red', 'yellow'] }).default('blue'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
})
