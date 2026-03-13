import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware.js';
import { authMiddleware, agentOnly } from '../../middleware/auth.middleware.js';
import {
  listCustomersQuery,
  listPoliciesQuery,
  listClaimsQuery,
  issuePolicyBody,
  updatePolicyBody,
  endorsementActionBody,
  updateClaimStatusBody,
  assignAdjusterBody,
  approveClaimBody,
  denyClaimBody,
  settlementBody,
  agentNoteBody,
  refundPaymentBody,
} from './agent.validators.js';
import {
  getDashboardSummary,
  getDashboardCustomers,
  getDashboardCustomerDetail,
  getDashboardActivities,
  listPolicies,
  getPolicyDetail,
  issuePolicy,
  updatePolicy,
  handleEndorsement,
  listClaims,
  getClaimDetail,
  updateClaimStatus,
  assignAdjuster,
  approveClaim,
  denyClaim,
  addNote,
  setSettlement,
  getCustomerPayments,
  getCustomerInvoices,
  refundPayment,
  getCommissions,
  getCommissionSummary,
} from './agent.controller.js';

export const agentRoutes = Router();

agentRoutes.use(authMiddleware, agentOnly);

// Dashboard
agentRoutes.get('/dashboard/summary', getDashboardSummary);
agentRoutes.get('/dashboard/customers', validate(listCustomersQuery, 'query'), getDashboardCustomers);
agentRoutes.get('/dashboard/customers/:id', getDashboardCustomerDetail);
agentRoutes.get('/dashboard/activities', getDashboardActivities);

// Policies
agentRoutes.get('/policies', validate(listPoliciesQuery, 'query'), listPolicies);
agentRoutes.get('/policies/:id', getPolicyDetail);
agentRoutes.post('/policies', validate(issuePolicyBody), issuePolicy);
agentRoutes.put('/policies/:id', validate(updatePolicyBody), updatePolicy);
agentRoutes.put('/policies/:id/endorsements/:eid', validate(endorsementActionBody), handleEndorsement);

// Claims
agentRoutes.get('/claims', validate(listClaimsQuery, 'query'), listClaims);
agentRoutes.get('/claims/:id', getClaimDetail);
agentRoutes.put('/claims/:id/status', validate(updateClaimStatusBody), updateClaimStatus);
agentRoutes.put('/claims/:id/assign', validate(assignAdjusterBody), assignAdjuster);
agentRoutes.put('/claims/:id/approve', validate(approveClaimBody), approveClaim);
agentRoutes.put('/claims/:id/deny', validate(denyClaimBody), denyClaim);
agentRoutes.post('/claims/:id/notes', validate(agentNoteBody), addNote);
agentRoutes.put('/claims/:id/settlement', validate(settlementBody), setSettlement);

// Billing
agentRoutes.get('/billing/customers/:uid/payments', getCustomerPayments);
agentRoutes.get('/billing/customers/:uid/invoices', getCustomerInvoices);
agentRoutes.post('/billing/payments/:id/refund', validate(refundPaymentBody), refundPayment);

// Commissions
agentRoutes.get('/commissions', getCommissions);
agentRoutes.get('/commissions/summary', getCommissionSummary);
