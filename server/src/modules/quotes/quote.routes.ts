import { Router } from 'express';
import { authMiddleware, customerOnly } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { startQuoteBody, convertQuoteBody } from './quote.validators.js';
import {
  listQuotes,
  createQuote,
  quoteDetail,
  quoteDetailPdf,
  convertQuote,
} from './quote.controller.js';

export const quoteRoutes = Router();

quoteRoutes.use(authMiddleware, customerOnly);

quoteRoutes.get('/', listQuotes);
quoteRoutes.post('/', validate(startQuoteBody), createQuote);
quoteRoutes.get('/:id', quoteDetail);
quoteRoutes.get('/:id/pdf', quoteDetailPdf);
quoteRoutes.post('/:id/convert', validate(convertQuoteBody), convertQuote);
