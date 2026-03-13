import { z } from 'zod';

export const startQuoteBody = z.object({
  type: z.enum([
    'auto',
    'home',
    'health',
    'life',
    'travel',
    'bike',
    'workers_comp',
  ]),
  profileData: z.object({}).passthrough(),
});

export const convertQuoteBody = z.object({
  planId: z.string().min(1, 'Plan ID is required'),
});

export type StartQuoteBody = z.infer<typeof startQuoteBody>;
export type ConvertQuoteBody = z.infer<typeof convertQuoteBody>;
