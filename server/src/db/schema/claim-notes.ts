import { sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const claimNotes = sqliteTable('claim_notes', {
  id: text('id').primaryKey(),
  claimId: text('claim_id').notNull(),
  authorType: text('author_type', { enum: ['customer', 'agent', 'adjuster'] }).notNull(),
  authorId: text('author_id').notNull(),
  content: text('content').notNull(),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
})
