import { z } from 'zod';

export const listPoliciesQuery = z.object({
  type: z
    .enum(['auto', 'home', 'health', 'life', 'travel', 'bike', 'workers_comp'])
    .optional(),
  status: z
    .enum(['active', 'expired', 'pending', 'cancelled', 'lapsed'])
    .optional(),
});

export const endorsementBody = z.object({
  type: z.enum([
    'add_coverage',
    'remove_coverage',
    'add_driver',
    'remove_driver',
    'add_vehicle',
    'modify',
    'cancel',
    'renew',
    'reinstate',
  ]),
  description: z.string().min(1, 'Description is required'),
  effectiveDate: z.string().optional(),
});

export const documentUploadBody = z.object({
  type: z.enum(['declaration', 'id_card', 'booklet', 'endorsement']),
  filename: z.string().min(1, 'Filename is required'),
  fileSize: z.number().int().positive().optional(),
});

export type ListPoliciesQuery = z.infer<typeof listPoliciesQuery>;
export type EndorsementBody = z.infer<typeof endorsementBody>;
export type DocumentUploadBody = z.infer<typeof documentUploadBody>;
