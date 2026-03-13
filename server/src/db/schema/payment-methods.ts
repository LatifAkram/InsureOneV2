import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const paymentMethods = sqliteTable('payment_methods', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  type: text('type', { enum: ['credit', 'debit', 'ach', 'digital_wallet'] }).notNull().default('credit'),
  bankName: text('bank_name').notNull(),
  lastFourDigits: text('last_four_digits').notNull(),
  expiryMonth: integer('expiry_month'),
  expiryYear: integer('expiry_year'),
  isDefault: integer('is_default', { mode: 'boolean' }).default(false),
  autoPayEnabled: integer('auto_pay_enabled', { mode: 'boolean' }).default(false),
  nickname: text('nickname'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
})
