import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import * as svc from './agent.service.js';

// ──────────────────────────── Dashboard ────────────────────────────

export const getDashboardSummary = asyncHandler(async (req: Request, res: Response) => {
  const data = await svc.getAgentSummary(req.agentId!);
  res.json(data);
});

export const getDashboardCustomers = asyncHandler(async (req: Request, res: Response) => {
  const { search, page, limit } = req.query as any;
  const data = await svc.getAgentCustomers(req.agentId!, {
    search,
    page: Number(page) || 1,
    limit: Number(limit) || 20,
  });
  res.json(data);
});

export const getDashboardCustomerDetail = asyncHandler(async (req: Request, res: Response) => {
  const data = await svc.getCustomerDetail(req.agentId!, req.params.id as string);
  res.json(data);
});

export const getDashboardActivities = asyncHandler(async (req: Request, res: Response) => {
  const data = await svc.getAgentActivities(req.agentId!);
  res.json({ activities: data });
});

// ──────────────────────────── Policies ────────────────────────────

export const listPolicies = asyncHandler(async (req: Request, res: Response) => {
  const { userId, type, status, page, limit } = req.query as any;
  const data = await svc.getAgentPolicies(req.agentId!, {
    userId,
    type,
    status,
    page: Number(page) || 1,
    limit: Number(limit) || 20,
  });
  res.json(data);
});

export const getPolicyDetail = asyncHandler(async (req: Request, res: Response) => {
  const data = await svc.getAgentPolicyDetail(req.agentId!, req.params.id as string);
  res.json(data);
});

export const issuePolicy = asyncHandler(async (req: Request, res: Response) => {
  const policy = await svc.issuePolicy(req.agentId!, req.body);
  res.status(201).json({ policy });
});

export const updatePolicy = asyncHandler(async (req: Request, res: Response) => {
  const policy = await svc.updatePolicy(req.agentId!, req.params.id as string, req.body);
  res.json({ policy });
});

export const handleEndorsement = asyncHandler(async (req: Request, res: Response) => {
  const endorsement = await svc.handleEndorsement(req.agentId!, req.params.eid as string, req.body);
  res.json({ endorsement });
});

// ──────────────────────────── Claims ────────────────────────────

export const listClaims = asyncHandler(async (req: Request, res: Response) => {
  const { status, type, page, limit } = req.query as any;
  const data = await svc.getAgentClaims(req.agentId!, {
    status,
    type,
    page: Number(page) || 1,
    limit: Number(limit) || 20,
  });
  res.json(data);
});

export const getClaimDetail = asyncHandler(async (req: Request, res: Response) => {
  const data = await svc.getAgentClaimDetail(req.agentId!, req.params.id as string);
  res.json(data);
});

export const updateClaimStatus = asyncHandler(async (req: Request, res: Response) => {
  const claim = await svc.updateClaimStatus(req.agentId!, req.params.id as string, req.body);
  res.json({ claim });
});

export const assignAdjuster = asyncHandler(async (req: Request, res: Response) => {
  const claim = await svc.assignAdjuster(req.agentId!, req.params.id as string, req.body.adjusterName);
  res.json({ claim });
});

export const approveClaim = asyncHandler(async (req: Request, res: Response) => {
  const claim = await svc.approveClaim(req.agentId!, req.params.id as string, req.body.amountApproved);
  res.json({ claim });
});

export const denyClaim = asyncHandler(async (req: Request, res: Response) => {
  const claim = await svc.denyClaim(req.agentId!, req.params.id as string, req.body.reason);
  res.json({ claim });
});

export const addNote = asyncHandler(async (req: Request, res: Response) => {
  const note = await svc.addAgentNote(req.agentId!, req.params.id as string, req.body.content);
  res.status(201).json({ note });
});

export const setSettlement = asyncHandler(async (req: Request, res: Response) => {
  const claim = await svc.setSettlement(req.agentId!, req.params.id as string, req.body);
  res.json({ claim });
});

// ──────────────────────────── Billing ────────────────────────────

export const getCustomerPayments = asyncHandler(async (req: Request, res: Response) => {
  const data = await svc.getCustomerPayments(req.agentId!, req.params.uid as string);
  res.json({ payments: data });
});

export const getCustomerInvoices = asyncHandler(async (req: Request, res: Response) => {
  const data = await svc.getCustomerInvoices(req.agentId!, req.params.uid as string);
  res.json({ invoices: data });
});

export const refundPayment = asyncHandler(async (req: Request, res: Response) => {
  const payment = await svc.refundPayment(req.agentId!, req.params.id as string);
  res.json({ payment });
});

// ──────────────────────────── Commissions ────────────────────────────

export const getCommissions = asyncHandler(async (req: Request, res: Response) => {
  const history = await svc.getCommissionHistory(req.agentId!);
  res.json({ history });
});

export const getCommissionSummary = asyncHandler(async (req: Request, res: Response) => {
  const summary = await svc.getCommissionSummary(req.agentId!);
  res.json(summary);
});
