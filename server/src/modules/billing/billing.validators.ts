import { z } from 'zod';

export const listPaymentsQuery = z.object({
  status: z
    .enum(['paid', 'pending', 'overdue', 'failed', 'refunded'])
    .optional(),
  policyId: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

export const makePaymentBody = z.object({
  paymentMethodId: z.string().min(1, 'Payment method ID is required'),
});

export const addPaymentMethodBody = z.object({
  type: z.enum(['credit', 'debit', 'ach', 'digital_wallet']),
  bankName: z.string().min(1, 'Bank name is required'),
  lastFourDigits: z
    .string()
    .length(4, 'Must be exactly 4 digits')
    .regex(/^\d{4}$/, 'Must be numeric'),
  expiryMonth: z.number().int().min(1).max(12).optional(),
  expiryYear: z.number().int().min(2024).optional(),
  nickname: z.string().optional(),
  isDefault: z.boolean().optional(),
  autoPayEnabled: z.boolean().optional(),
});

export const updatePaymentMethodBody = z.object({
  isDefault: z.boolean().optional(),
  autoPayEnabled: z.boolean().optional(),
  nickname: z.string().optional(),
});

export const paperlessBody = z.object({
  enrolled: z.boolean(),
});

export type ListPaymentsQuery = z.infer<typeof listPaymentsQuery>;
export type MakePaymentBody = z.infer<typeof makePaymentBody>;
export type AddPaymentMethodBody = z.infer<typeof addPaymentMethodBody>;
export type UpdatePaymentMethodBody = z.infer<typeof updatePaymentMethodBody>;
export type PaperlessBody = z.infer<typeof paperlessBody>;
