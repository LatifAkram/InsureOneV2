import { z } from 'zod';

export const listCustomersQuery = z.object({
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const issuePolicyBody = z.object({
  userId: z.string().min(1, 'userId is required'),
  type: z.enum(['auto', 'home', 'health', 'life', 'travel', 'bike', 'workers_comp']),
  displayName: z.string().min(1, 'displayName is required'),
  premium: z.number().int().positive(),
  premiumFrequency: z.enum(['monthly', 'quarterly', 'yearly']).default('yearly'),
  deductible: z.number().int().min(0).optional(),
  coverageLimit: z.number().int().min(0).optional(),
  validFrom: z.string().min(1),
  validUntil: z.string().min(1),
  autoRenew: z.boolean().optional(),
});

export const updatePolicyBody = z.object({
  status: z.enum(['active', 'expired', 'pending', 'cancelled', 'lapsed']).optional(),
  premium: z.number().int().positive().optional(),
  deductible: z.number().int().min(0).optional(),
  coverageLimit: z.number().int().min(0).optional(),
  validFrom: z.string().optional(),
  validUntil: z.string().optional(),
  autoRenew: z.boolean().optional(),
});

export const endorsementActionBody = z.object({
  status: z.enum(['approved', 'rejected']),
});

export const updateClaimStatusBody = z.object({
  status: z.enum(['reported', 'review', 'estimation', 'approved', 'denied', 'paid', 'closed']),
});

export const assignAdjusterBody = z.object({
  adjusterName: z.string().min(1, 'Adjuster name is required'),
});

export const approveClaimBody = z.object({
  amountApproved: z.number().int().positive(),
});

export const denyClaimBody = z.object({
  reason: z.string().min(1, 'Reason is required'),
});

export const settlementBody = z.object({
  amountApproved: z.number().int().positive(),
  settlementMethod: z.string().min(1),
});

export const agentNoteBody = z.object({
  content: z.string().min(1, 'Content is required'),
});

export const refundPaymentBody = z.object({
  reason: z.string().optional(),
});

export const listPoliciesQuery = z.object({
  userId: z.string().optional(),
  type: z.string().optional(),
  status: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const listClaimsQuery = z.object({
  status: z.string().optional(),
  type: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type IssuePolicyInput = z.infer<typeof issuePolicyBody>;
export type UpdatePolicyInput = z.infer<typeof updatePolicyBody>;
export type EndorsementActionInput = z.infer<typeof endorsementActionBody>;
export type UpdateClaimStatusInput = z.infer<typeof updateClaimStatusBody>;
export type AssignAdjusterInput = z.infer<typeof assignAdjusterBody>;
export type ApproveClaimInput = z.infer<typeof approveClaimBody>;
export type DenyClaimInput = z.infer<typeof denyClaimBody>;
export type SettlementInput = z.infer<typeof settlementBody>;
export type AgentNoteInput = z.infer<typeof agentNoteBody>;
export type RefundPaymentInput = z.infer<typeof refundPaymentBody>;
