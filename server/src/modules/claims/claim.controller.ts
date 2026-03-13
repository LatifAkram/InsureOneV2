import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import {
  getUserClaims,
  getClaimDetail,
  fileClaim,
  uploadClaimDocument,
  addClaimNote,
  acceptSettlement,
  rejectSettlement,
} from './claim.service.js';

export const listClaims = asyncHandler(async (req: Request, res: Response) => {
  const result = await getUserClaims(req.userId!, req.query as any);
  res.status(200).json({ claims: result });
});

export const getClaim = asyncHandler(async (req: Request, res: Response) => {
  const result = await getClaimDetail(req.params.id as string, req.userId!);
  res.status(200).json({ claim: result });
});

export const fileNewClaim = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await fileClaim(req.userId!, req.body);
    res.status(201).json({ claim: result });
  },
);

export const uploadDoc = asyncHandler(async (req: Request, res: Response) => {
  const result = await uploadClaimDocument(
    req.params.id as string,
    req.userId!,
    req.body,
  );
  res.status(201).json({ document: result });
});

export const addNote = asyncHandler(async (req: Request, res: Response) => {
  const result = await addClaimNote(req.params.id as string, req.userId!, req.body);
  res.status(201).json({ note: result });
});

export const acceptClaimSettlement = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await acceptSettlement(req.params.id as string, req.userId!);
    res.status(200).json({ claim: result });
  },
);

export const rejectClaimSettlement = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await rejectSettlement(req.params.id as string, req.userId!);
    res.status(200).json({ claim: result });
  },
);
