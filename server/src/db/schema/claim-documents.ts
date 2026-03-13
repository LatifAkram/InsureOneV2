import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const claimDocuments = sqliteTable('claim_documents', {
  id: text('id').primaryKey(),
  claimId: text('claim_id').notNull(),
  type: text('type', { enum: ['photo', 'video', 'police_report', 'estimate', 'receipt', 'other'] }).notNull(),
  filename: text('filename').notNull(),
  fileType: text('file_type'),
  fileSize: integer('file_size').default(0),
  storagePath: text('storage_path'),
  uploadedAt: text('uploaded_at').notNull().$defaultFn(() => new Date().toISOString()),
})
