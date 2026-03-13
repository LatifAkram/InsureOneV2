import { z } from 'zod';

export const fileClaimBody = z.object({
  policyId: z.string().min(1, 'Policy ID is required'),
  type: z.string().min(1, 'Claim type is required'),
  description: z.string().min(1, 'Description is required'),
  incidentDate: z.string().min(1, 'Incident date is required'),
  incidentLocation: z.string().optional(),
  amountClaimed: z.number().int().positive().optional(),
});

export const uploadClaimDocBody = z.object({
  type: z.enum([
    'photo',
    'video',
    'police_report',
    'estimate',
    'receipt',
    'other',
  ]),
  filename: z.string().min(1, 'Filename is required'),
  fileType: z.string().optional(),
  fileSize: z.number().int().positive().optional(),
});

export const addNoteBody = z.object({
  content: z.string().min(1, 'Content is required'),
});

export const listClaimsQuery = z.object({
  status: z
    .enum([
      'reported',
      'review',
      'estimation',
      'approved',
      'denied',
      'paid',
      'closed',
    ])
    .optional(),
  policyId: z.string().optional(),
});

export type FileClaimBody = z.infer<typeof fileClaimBody>;
export type UploadClaimDocBody = z.infer<typeof uploadClaimDocBody>;
export type AddNoteBody = z.infer<typeof addNoteBody>;
export type ListClaimsQuery = z.infer<typeof listClaimsQuery>;
