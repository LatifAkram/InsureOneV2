import type { Request, Response } from 'express';
import path from 'path';
import { asyncHandler } from '../../utils/async-handler.js';
import {
  getUserQuotes,
  startQuote,
  getQuoteDetail,
  convertQuoteToPolicy,
} from './quote.service.js';
import { generateQuoteComparison } from '../chat/document-generator.js';

export const listQuotes = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await getUserQuotes(req.userId!);
    res.status(200).json({ quotes: data });
  },
);

export const createQuote = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await startQuote(req.userId!, req.body);
    res.status(201).json(result);
  },
);

export const quoteDetail = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getQuoteDetail(req.params.id as string, req.userId!);
    res.status(200).json(result);
  },
);

export const quoteDetailPdf = asyncHandler(
  async (req: Request, res: Response) => {
    const { quote, plans } = await getQuoteDetail(req.params.id as string, req.userId!);
    const result = await generateQuoteComparison({ quote: quote as any, plans: plans as any });
    const filePath = path.resolve('uploads/generated', result.filename);
    res.download(filePath, result.filename);
  },
);

export const convertQuote = asyncHandler(
  async (req: Request, res: Response) => {
    const policy = await convertQuoteToPolicy(
      req.params.id as string,
      req.userId!,
      req.body.planId,
    );
    res.status(201).json({ policy });
  },
);
