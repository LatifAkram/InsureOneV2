import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import { authMiddleware, customerOnly } from '../../middleware/auth.middleware.js';
import { chatLimiter } from '../../middleware/rate-limit.middleware.js';
import { chatUpload } from './file-upload.js';
import { handleMessage } from './chat.controller.js';
import { asyncHandler } from '../../utils/async-handler.js';

export const chatRoutes = Router();

// POST /message — accepts multipart (text + optional files)
chatRoutes.post(
  '/message',
  authMiddleware,
  customerOnly,
  chatLimiter,
  chatUpload.array('files', 5),
  asyncHandler(handleMessage),
);

// GET /files/:filename — authenticated file download
chatRoutes.get(
  '/files/:filename',
  authMiddleware,
  customerOnly,
  (req, res) => {
    const filename = req.params.filename as string;
    // Sanitize — only allow alphanumeric, hyphens, dots, underscores
    if (!/^[\w\-. ]+$/.test(filename)) {
      res.status(400).json({ error: 'Invalid filename' });
      return;
    }

    const filePath = path.resolve('uploads/generated', filename);

    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'File not found' });
      return;
    }

    res.download(filePath, filename);
  },
);
