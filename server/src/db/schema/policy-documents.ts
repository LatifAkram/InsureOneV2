import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const policyDocuments = sqliteTable('policy_documents', {
  id: text('id').primaryKey(),
  policyId: text('policy_id').notNull(),
  type: text('type', { enum: ['declaration', 'id_card', 'booklet', 'endorsement'] }).notNull(),
  filename: text('filename').notNull(),
  fileSize: integer('file_size').default(0),
  storagePath: text('storage_path'),
  uploadedAt: text('uploaded_at').notNull().$defaultFn(() => new Date().toISOString()),
})
