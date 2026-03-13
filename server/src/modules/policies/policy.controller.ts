import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import {
  getUserPolicies,
  getPolicyDetail,
  requestEndorsement,
  getPolicyEndorsements,
  getPolicyCoverages,
  getPolicyDocuments,
  uploadDocument,
  requestRenewal,
  requestCancellation,
  requestReinstatement,
} from './policy.service.js';

export const listPolicies = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getUserPolicies(req.userId!, req.query as any);
    res.status(200).json({ policies: result });
  },
);

export const getPolicy = asyncHandler(async (req: Request, res: Response) => {
  const result = await getPolicyDetail(req.params.id as string, req.userId!);
  res.status(200).json({ policy: result });
});

export const getCoverages = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getPolicyCoverages(req.params.id as string, req.userId!);
    res.status(200).json({ coverages: result });
  },
);

export const getDocuments = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getPolicyDocuments(req.params.id as string, req.userId!);
    res.status(200).json({ documents: result });
  },
);

export const uploadDoc = asyncHandler(async (req: Request, res: Response) => {
  const result = await uploadDocument(req.params.id as string, req.userId!, req.body);
  res.status(201).json({ document: result });
});

export const submitEndorsement = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await requestEndorsement(
      req.params.id as string,
      req.userId!,
      req.body,
    );
    res.status(201).json({ endorsement: result });
  },
);

export const listEndorsements = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getPolicyEndorsements(req.params.id as string, req.userId!);
    res.status(200).json({ endorsements: result });
  },
);

export const renewPolicy = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await requestRenewal(req.params.id as string, req.userId!);
    res.status(201).json({ endorsement: result });
  },
);

export const cancelPolicy = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await requestCancellation(req.params.id as string, req.userId!);
    res.status(201).json({ endorsement: result });
  },
);

export const reinstatePolicy = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await requestReinstatement(req.params.id as string, req.userId!);
    res.status(201).json({ endorsement: result });
  },
);
