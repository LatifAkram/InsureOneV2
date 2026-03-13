import { z } from 'zod';

export const sendMessageBody = z.object({
  message: z.string().min(1).max(2000),
  conversationId: z.string().optional(),
});

export type SendMessageBody = z.infer<typeof sendMessageBody>;
