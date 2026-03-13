import type { Request, Response } from 'express';
import { processMessage } from './chat.service.js';
import type { UploadedFile } from './chat.service.js';

export async function handleMessage(req: Request, res: Response) {
  const userId = req.userId as string;
  const { message, conversationId } = req.body;

  // Collect uploaded files from multer
  const files = req.files as Express.Multer.File[] | undefined;
  const uploadedFiles: UploadedFile[] | undefined = files?.length
    ? files.map((f) => ({
        path: f.path,
        mimetype: f.mimetype,
        originalname: f.originalname,
        size: f.size,
      }))
    : undefined;

  const result = await processMessage(userId, message, conversationId, uploadedFiles);

  res.json(result);
}
