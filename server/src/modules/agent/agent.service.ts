import { eq, and, desc, like, sql, count, or, inArray } from 'drizzle-orm';
import { db } from '../../config/database.js';
import {
  users,
  agents,
  policies,
  policyCoverages,
  policyDocuments,
  endorsements,
  claims,
  claimSteps,
  claimDocuments,
  claimNotes,
  payments,
  invoices,
  activities,
  notifications,
} from '../../db/schema/index.js';
import { genId, genPolicyNumber } from '../../utils/id.js';
import { ApiError } from '../../utils/api-error.js';
import type {
  IssuePolicyInput,
  UpdatePolicyInput,
  EndorsementActionInput,
  UpdateClaimStatusInput,
  AssignAdjusterInput,
  ApproveClaimInput,
  DenyClaimInput,
  SettlementInput,
  AgentNoteInput,
} from './agent.validators.js';

// ──────────────────────────── helpers ────────────────────────────

function now() {
  return new Date().toISOString();
}

async function verifyAgentOwnsPolicy(agentId: string, policyId: string) {
  const [policy] = await db
    .select()
    .from(policies)
    .where(and(eq(policies.id, policyId), eq(policies.agentId, agentId)));
  if (!policy) throw ApiError.notFound('Policy not found or not assigned to you');
  return policy;
}

async function verifyAgentAccessClaim(agentId: string, claimId: string) {
  const [claim] = await db.select().from(claims).where(eq(claims.id, claimId));
  if (!claim) throw ApiError.notFound('Claim not found');

  // Agent has access if assigned directly or owns the claim's policy
  if (claim.assignedAgentId === agentId) return claim;

  const [policy] = await db
    .select()
    .from(policies)
    .where(and(eq(policies.id, claim.policyId), eq(policies.agentId, agentId)));
  if (!policy) throw ApiError.forbidden('You do not have access to this claim');

  return claim;
}

async function verifyCustomerRelationship(agentId: string, customerId: string) {
  const [match] = await db
    .select({ id: policies.id })
    .from(policies)
    .where(and(eq(policies.agentId, agentId), eq(policies.userId, customerId)))
    .limit(1);
  if (!match) throw ApiError.forbidden('Customer is not assigned to you');
}

// ──────────────────────────── Dashboard ────────────────────────────

export async function getAgentSummary(agentId: string) {
  // Total unique customers
  const customerRows = await db
    .selectDistinct({ userId: policies.userId })
    .from(policies)
    .where(eq(policies.agentId, agentId));
  const totalCustomers = customerRows.length;

  // Total policies
  const [policyCount] = await db
    .select({ value: count() })
    .from(policies)
    .where(eq(policies.agentId, agentId));
  const totalPolicies = policyCount.value;

  // Pending claims (on agent's policies or assigned to agent)
  const agentPolicyIds = (
    await db.select({ id: policies.id }).from(policies).where(eq(policies.agentId, agentId))
  ).map((r) => r.id);

  let pendingClaims = 0;
  if (agentPolicyIds.length > 0) {
    const [pendingCount] = await db
      .select({ value: count() })
      .from(claims)
      .where(
        and(
          or(
            eq(claims.assignedAgentId, agentId),
            inArray(claims.policyId, agentPolicyIds),
          ),
          inArray(claims.status, ['reported', 'review', 'estimation']),
        ),
      );
    pendingClaims = pendingCount.value;
  }

  // Total commissions: sum(premium * commissionRate) for active policies
  const [agent] = await db.select().from(agents).where(eq(agents.id, agentId));
  const rate = agent?.commissionRate ?? 0.1;

  const [commResult] = await db
    .select({ total: sql<number>`coalesce(sum(${policies.premium}), 0)` })
    .from(policies)
    .where(and(eq(policies.agentId, agentId), eq(policies.status, 'active')));
  const totalCommissions = Math.round((commResult.total ?? 0) * rate);

  return { totalCustomers, totalPolicies, pendingClaims, totalCommissions };
}

export async function getAgentCustomers(
  agentId: string,
  filters: { search?: string; page: number; limit: number },
) {
  const { search, page, limit } = filters;
  const offset = (page - 1) * limit;

  // Get distinct user IDs for this agent
  const customerIds = (
    await db
      .selectDistinct({ userId: policies.userId })
      .from(policies)
      .where(eq(policies.agentId, agentId))
  ).map((r) => r.userId);

  if (customerIds.length === 0) return { customers: [], total: 0, page, limit };

  const conditions = [inArray(users.id, customerIds)];
  if (search) {
    conditions.push(
      or(like(users.name, `%${search}%`), like(users.email, `%${search}%`))!,
    );
  }

  const [totalRow] = await db
    .select({ value: count() })
    .from(users)
    .where(and(...conditions));

  const customerList = await db
    .select()
    .from(users)
    .where(and(...conditions))
    .limit(limit)
    .offset(offset);

  // Strip password hashes
  const customers = customerList.map(({ passwordHash: _, ...rest }) => rest);

  return { customers, total: totalRow.value, page, limit };
}

export async function getCustomerDetail(agentId: string, customerId: string) {
  await verifyCustomerRelationship(agentId, customerId);

  const [user] = await db.select().from(users).where(eq(users.id, customerId));
  if (!user) throw ApiError.notFound('Customer not found');
  const { passwordHash: _, ...customer } = user;

  const customerPolicies = await db
    .select()
    .from(policies)
    .where(eq(policies.userId, customerId))
    .orderBy(desc(policies.createdAt));

  const customerClaims = await db
    .select()
    .from(claims)
    .where(eq(claims.userId, customerId))
    .orderBy(desc(claims.createdAt));

  const customerPayments = await db
    .select()
    .from(payments)
    .where(eq(payments.userId, customerId))
    .orderBy(desc(payments.createdAt));

  return { customer, policies: customerPolicies, claims: customerClaims, payments: customerPayments };
}

export async function getAgentActivities(agentId: string, limit = 20) {
  return db
    .select()
    .from(activities)
    .where(eq(activities.agentId, agentId))
    .orderBy(desc(activities.createdAt))
    .limit(limit);
}

// ──────────────────────────── Policies ────────────────────────────

export async function getAgentPolicies(
  agentId: string,
  filters: { userId?: string; type?: string; status?: string; page: number; limit: number },
) {
  const { userId, type, status, page, limit } = filters;
  const offset = (page - 1) * limit;

  const conditions: ReturnType<typeof eq>[] = [eq(policies.agentId, agentId)];
  if (userId) conditions.push(eq(policies.userId, userId));
  if (type) conditions.push(eq(policies.type, type as any));
  if (status) conditions.push(eq(policies.status, status as any));

  const [totalRow] = await db
    .select({ value: count() })
    .from(policies)
    .where(and(...conditions));

  const rows = await db
    .select()
    .from(policies)
    .where(and(...conditions))
    .orderBy(desc(policies.createdAt))
    .limit(limit)
    .offset(offset);

  return { policies: rows, total: totalRow.value, page, limit };
}

export async function getAgentPolicyDetail(agentId: string, policyId: string) {
  const policy = await verifyAgentOwnsPolicy(agentId, policyId);

  const coverages = await db
    .select()
    .from(policyCoverages)
    .where(eq(policyCoverages.policyId, policyId));

  const documents = await db
    .select()
    .from(policyDocuments)
    .where(eq(policyDocuments.policyId, policyId));

  return { policy, coverages, documents };
}

export async function issuePolicy(agentId: string, data: IssuePolicyInput) {
  // Verify user exists
  const [user] = await db.select().from(users).where(eq(users.id, data.userId));
  if (!user) throw ApiError.notFound('User not found');

  const id = genId();
  const policyNumber = genPolicyNumber();
  const ts = now();

  await db.insert(policies).values({
    id,
    userId: data.userId,
    agentId,
    type: data.type,
    displayName: data.displayName,
    policyNumber,
    status: 'active',
    premium: data.premium,
    premiumFrequency: data.premiumFrequency ?? 'yearly',
    deductible: data.deductible ?? 0,
    coverageLimit: data.coverageLimit ?? 0,
    validFrom: data.validFrom,
    validUntil: data.validUntil,
    autoRenew: data.autoRenew ?? true,
    createdAt: ts,
    updatedAt: ts,
  });

  // Activity
  await db.insert(activities).values({
    id: genId(),
    agentId,
    entityType: 'policy',
    entityId: id,
    title: 'Policy Issued',
    description: `Issued policy ${policyNumber} for customer`,
    color: 'green',
    createdAt: ts,
  });

  // Notification for customer
  await db.insert(notifications).values({
    id: genId(),
    userId: data.userId,
    title: 'New Policy Issued',
    message: `A new ${data.type} policy (${policyNumber}) has been issued for you.`,
    type: 'success',
    category: 'policy',
    actionUrl: `/policies/${id}`,
    createdAt: ts,
  });

  const [created] = await db.select().from(policies).where(eq(policies.id, id));
  return created;
}

export async function updatePolicy(agentId: string, policyId: string, data: UpdatePolicyInput) {
  await verifyAgentOwnsPolicy(agentId, policyId);

  const ts = now();
  await db
    .update(policies)
    .set({ ...data, updatedAt: ts } as any)
    .where(eq(policies.id, policyId));

  await db.insert(activities).values({
    id: genId(),
    agentId,
    entityType: 'policy',
    entityId: policyId,
    title: 'Policy Updated',
    description: `Updated policy fields: ${Object.keys(data).join(', ')}`,
    color: 'blue',
    createdAt: ts,
  });

  const [updated] = await db.select().from(policies).where(eq(policies.id, policyId));
  return updated;
}

export async function handleEndorsement(
  agentId: string,
  endorsementId: string,
  action: EndorsementActionInput,
) {
  const [endorsement] = await db
    .select()
    .from(endorsements)
    .where(eq(endorsements.id, endorsementId));
  if (!endorsement) throw ApiError.notFound('Endorsement not found');

  // Verify agent owns the policy
  await verifyAgentOwnsPolicy(agentId, endorsement.policyId);

  const ts = now();
  await db
    .update(endorsements)
    .set({
      status: action.status,
      resolvedAt: ts,
      resolvedBy: agentId,
    })
    .where(eq(endorsements.id, endorsementId));

  // Get the policy to find the customer
  const [policy] = await db
    .select()
    .from(policies)
    .where(eq(policies.id, endorsement.policyId));

  await db.insert(activities).values({
    id: genId(),
    agentId,
    entityType: 'endorsement',
    entityId: endorsementId,
    title: `Endorsement ${action.status === 'approved' ? 'Approved' : 'Rejected'}`,
    description: `${action.status === 'approved' ? 'Approved' : 'Rejected'} endorsement for policy ${policy?.policyNumber}`,
    color: action.status === 'approved' ? 'green' : 'red',
    createdAt: ts,
  });

  await db.insert(notifications).values({
    id: genId(),
    userId: policy?.userId ?? endorsement.requestedBy,
    title: `Endorsement ${action.status === 'approved' ? 'Approved' : 'Rejected'}`,
    message: `Your endorsement request for policy ${policy?.policyNumber} has been ${action.status}.`,
    type: action.status === 'approved' ? 'success' : 'warning',
    category: 'policy',
    actionUrl: `/policies/${endorsement.policyId}`,
    createdAt: ts,
  });

  const [updated] = await db
    .select()
    .from(endorsements)
    .where(eq(endorsements.id, endorsementId));
  return updated;
}

// ──────────────────────────── Claims ────────────────────────────

export async function getAgentClaims(
  agentId: string,
  filters: { status?: string; type?: string; page: number; limit: number },
) {
  const { status, type, page, limit } = filters;
  const offset = (page - 1) * limit;

  // Get agent's policy IDs
  const agentPolicyIds = (
    await db.select({ id: policies.id }).from(policies).where(eq(policies.agentId, agentId))
  ).map((r) => r.id);

  if (agentPolicyIds.length === 0 && !agentId) {
    return { claims: [], total: 0, page, limit };
  }

  const baseCondition =
    agentPolicyIds.length > 0
      ? or(eq(claims.assignedAgentId, agentId), inArray(claims.policyId, agentPolicyIds))!
      : eq(claims.assignedAgentId, agentId);

  const conditions: any[] = [baseCondition];
  if (status) conditions.push(eq(claims.status, status as any));
  if (type) conditions.push(eq(claims.type, type));

  const [totalRow] = await db
    .select({ value: count() })
    .from(claims)
    .where(and(...conditions));

  const rows = await db
    .select()
    .from(claims)
    .where(and(...conditions))
    .orderBy(desc(claims.createdAt))
    .limit(limit)
    .offset(offset);

  return { claims: rows, total: totalRow.value, page, limit };
}

export async function getAgentClaimDetail(agentId: string, claimId: string) {
  const claim = await verifyAgentAccessClaim(agentId, claimId);

  const steps = await db
    .select()
    .from(claimSteps)
    .where(eq(claimSteps.claimId, claimId))
    .orderBy(claimSteps.sortOrder);

  const documents = await db
    .select()
    .from(claimDocuments)
    .where(eq(claimDocuments.claimId, claimId));

  const notes = await db
    .select()
    .from(claimNotes)
    .where(eq(claimNotes.claimId, claimId))
    .orderBy(desc(claimNotes.createdAt));

  return { claim, steps, documents, notes };
}

export async function updateClaimStatus(
  agentId: string,
  claimId: string,
  statusInput: UpdateClaimStatusInput,
) {
  const claim = await verifyAgentAccessClaim(agentId, claimId);
  const ts = now();

  await db
    .update(claims)
    .set({ status: statusInput.status, updatedAt: ts })
    .where(eq(claims.id, claimId));

  // Update the relevant claim step
  const stepLabelMap: Record<string, string> = {
    reported: 'Reported',
    review: 'Under Review',
    estimation: 'Estimation',
    approved: 'Approved',
    denied: 'Denied',
    paid: 'Payment',
    closed: 'Closed',
  };
  const stepLabel = stepLabelMap[statusInput.status];
  if (stepLabel) {
    await db
      .update(claimSteps)
      .set({ status: 'completed', completedAt: ts })
      .where(and(eq(claimSteps.claimId, claimId), eq(claimSteps.label, stepLabel)));
  }

  await db.insert(activities).values({
    id: genId(),
    agentId,
    entityType: 'claim',
    entityId: claimId,
    title: 'Claim Status Updated',
    description: `Updated claim ${claim.claimNumber} status to ${statusInput.status}`,
    color: 'blue',
    createdAt: ts,
  });

  await db.insert(notifications).values({
    id: genId(),
    userId: claim.userId,
    title: 'Claim Status Updated',
    message: `Your claim ${claim.claimNumber} status has been updated to ${statusInput.status}.`,
    type: 'info',
    category: 'claim',
    actionUrl: `/claims/${claimId}`,
    createdAt: ts,
  });

  const [updated] = await db.select().from(claims).where(eq(claims.id, claimId));
  return updated;
}

export async function assignAdjuster(agentId: string, claimId: string, adjusterName: string) {
  const claim = await verifyAgentAccessClaim(agentId, claimId);
  const ts = now();

  await db
    .update(claims)
    .set({ adjusterName, updatedAt: ts })
    .where(eq(claims.id, claimId));

  await db.insert(activities).values({
    id: genId(),
    agentId,
    entityType: 'claim',
    entityId: claimId,
    title: 'Adjuster Assigned',
    description: `Assigned adjuster ${adjusterName} to claim ${claim.claimNumber}`,
    color: 'purple',
    createdAt: ts,
  });

  const [updated] = await db.select().from(claims).where(eq(claims.id, claimId));
  return updated;
}

export async function approveClaim(agentId: string, claimId: string, amountApproved: number) {
  const claim = await verifyAgentAccessClaim(agentId, claimId);
  const ts = now();

  await db
    .update(claims)
    .set({ status: 'approved', amountApproved, updatedAt: ts })
    .where(eq(claims.id, claimId));

  // Mark the Approved step as completed
  await db
    .update(claimSteps)
    .set({ status: 'completed', completedAt: ts })
    .where(and(eq(claimSteps.claimId, claimId), eq(claimSteps.label, 'Approved')));

  await db.insert(activities).values({
    id: genId(),
    agentId,
    entityType: 'claim',
    entityId: claimId,
    title: 'Claim Approved',
    description: `Approved claim ${claim.claimNumber} for amount ${amountApproved}`,
    color: 'green',
    createdAt: ts,
  });

  await db.insert(notifications).values({
    id: genId(),
    userId: claim.userId,
    title: 'Claim Approved',
    message: `Your claim ${claim.claimNumber} has been approved for $${(amountApproved / 100).toFixed(2)}.`,
    type: 'success',
    category: 'claim',
    actionUrl: `/claims/${claimId}`,
    createdAt: ts,
  });

  const [updated] = await db.select().from(claims).where(eq(claims.id, claimId));
  return updated;
}

export async function denyClaim(agentId: string, claimId: string, reason: string) {
  const claim = await verifyAgentAccessClaim(agentId, claimId);
  const ts = now();

  await db
    .update(claims)
    .set({ status: 'denied', updatedAt: ts })
    .where(eq(claims.id, claimId));

  // Add note with denial reason
  await db.insert(claimNotes).values({
    id: genId(),
    claimId,
    authorType: 'agent',
    authorId: agentId,
    content: `Claim denied: ${reason}`,
    createdAt: ts,
  });

  await db.insert(activities).values({
    id: genId(),
    agentId,
    entityType: 'claim',
    entityId: claimId,
    title: 'Claim Denied',
    description: `Denied claim ${claim.claimNumber}: ${reason}`,
    color: 'red',
    createdAt: ts,
  });

  await db.insert(notifications).values({
    id: genId(),
    userId: claim.userId,
    title: 'Claim Denied',
    message: `Your claim ${claim.claimNumber} has been denied. Reason: ${reason}`,
    type: 'error',
    category: 'claim',
    actionUrl: `/claims/${claimId}`,
    createdAt: ts,
  });

  const [updated] = await db.select().from(claims).where(eq(claims.id, claimId));
  return updated;
}

export async function addAgentNote(agentId: string, claimId: string, content: string) {
  await verifyAgentAccessClaim(agentId, claimId);
  const ts = now();

  const id = genId();
  await db.insert(claimNotes).values({
    id,
    claimId,
    authorType: 'agent',
    authorId: agentId,
    content,
    createdAt: ts,
  });

  const [note] = await db.select().from(claimNotes).where(eq(claimNotes.id, id));
  return note;
}

export async function setSettlement(
  agentId: string,
  claimId: string,
  data: { amountApproved: number; settlementMethod: string },
) {
  const claim = await verifyAgentAccessClaim(agentId, claimId);
  const ts = now();

  await db
    .update(claims)
    .set({
      amountApproved: data.amountApproved,
      settlementMethod: data.settlementMethod,
      updatedAt: ts,
    })
    .where(eq(claims.id, claimId));

  await db.insert(activities).values({
    id: genId(),
    agentId,
    entityType: 'claim',
    entityId: claimId,
    title: 'Settlement Set',
    description: `Set settlement for claim ${claim.claimNumber}: $${(data.amountApproved / 100).toFixed(2)} via ${data.settlementMethod}`,
    color: 'green',
    createdAt: ts,
  });

  await db.insert(notifications).values({
    id: genId(),
    userId: claim.userId,
    title: 'Claim Settlement',
    message: `A settlement of $${(data.amountApproved / 100).toFixed(2)} has been set for your claim ${claim.claimNumber} via ${data.settlementMethod}.`,
    type: 'success',
    category: 'claim',
    actionUrl: `/claims/${claimId}`,
    createdAt: ts,
  });

  const [updated] = await db.select().from(claims).where(eq(claims.id, claimId));
  return updated;
}

// ──────────────────────────── Billing ────────────────────────────

export async function getCustomerPayments(agentId: string, customerId: string) {
  await verifyCustomerRelationship(agentId, customerId);

  return db
    .select()
    .from(payments)
    .where(eq(payments.userId, customerId))
    .orderBy(desc(payments.createdAt));
}

export async function getCustomerInvoices(agentId: string, customerId: string) {
  await verifyCustomerRelationship(agentId, customerId);

  return db
    .select()
    .from(invoices)
    .where(eq(invoices.userId, customerId))
    .orderBy(desc(invoices.createdAt));
}

export async function refundPayment(agentId: string, paymentId: string) {
  const [payment] = await db.select().from(payments).where(eq(payments.id, paymentId));
  if (!payment) throw ApiError.notFound('Payment not found');

  // Verify agent relationship through the policy
  const [policy] = await db
    .select()
    .from(policies)
    .where(and(eq(policies.id, payment.policyId), eq(policies.agentId, agentId)));
  if (!policy) throw ApiError.forbidden('You do not have access to this payment');

  if (payment.status === 'refunded') throw new ApiError(400, 'Payment already refunded');

  const ts = now();
  await db
    .update(payments)
    .set({ status: 'refunded' })
    .where(eq(payments.id, paymentId));

  await db.insert(activities).values({
    id: genId(),
    agentId,
    entityType: 'payment',
    entityId: paymentId,
    title: 'Payment Refunded',
    description: `Refunded payment of $${(payment.amount / 100).toFixed(2)} for policy ${policy.policyNumber}`,
    color: 'red',
    createdAt: ts,
  });

  await db.insert(notifications).values({
    id: genId(),
    userId: payment.userId,
    title: 'Payment Refunded',
    message: `A payment of $${(payment.amount / 100).toFixed(2)} for policy ${policy.policyNumber} has been refunded.`,
    type: 'info',
    category: 'billing',
    actionUrl: `/payments/${paymentId}`,
    createdAt: ts,
  });

  const [updated] = await db.select().from(payments).where(eq(payments.id, paymentId));
  return updated;
}

// ──────────────────────────── Commissions ────────────────────────────

export async function getCommissionHistory(agentId: string) {
  const [agent] = await db.select().from(agents).where(eq(agents.id, agentId));
  if (!agent) throw ApiError.notFound('Agent not found');
  const rate = agent.commissionRate ?? 0.1;

  // Get active policies grouped by month of creation
  const rows = await db
    .select({
      month: sql<string>`substr(${policies.createdAt}, 1, 7)`,
      totalPremium: sql<number>`coalesce(sum(${policies.premium}), 0)`,
      policyCount: count(),
    })
    .from(policies)
    .where(and(eq(policies.agentId, agentId), eq(policies.status, 'active')))
    .groupBy(sql`substr(${policies.createdAt}, 1, 7)`)
    .orderBy(desc(sql`substr(${policies.createdAt}, 1, 7)`));

  return rows.map((r) => ({
    month: r.month,
    totalPremium: r.totalPremium,
    commission: Math.round(r.totalPremium * rate),
    policyCount: r.policyCount,
  }));
}

export async function getCommissionSummary(agentId: string) {
  const [agent] = await db.select().from(agents).where(eq(agents.id, agentId));
  if (!agent) throw ApiError.notFound('Agent not found');
  const rate = agent.commissionRate ?? 0.1;

  // Total earned from all active policies
  const [totalRow] = await db
    .select({ total: sql<number>`coalesce(sum(${policies.premium}), 0)` })
    .from(policies)
    .where(and(eq(policies.agentId, agentId), eq(policies.status, 'active')));

  const totalEarned = Math.round((totalRow.total ?? 0) * rate);

  // This month
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  const [monthRow] = await db
    .select({ total: sql<number>`coalesce(sum(${policies.premium}), 0)` })
    .from(policies)
    .where(
      and(
        eq(policies.agentId, agentId),
        eq(policies.status, 'active'),
        like(policies.createdAt, `${currentMonth}%`),
      ),
    );
  const pendingThisMonth = Math.round((monthRow.total ?? 0) * rate);

  // YTD
  const currentYear = new Date().getFullYear().toString();
  const [ytdRow] = await db
    .select({ total: sql<number>`coalesce(sum(${policies.premium}), 0)` })
    .from(policies)
    .where(
      and(
        eq(policies.agentId, agentId),
        eq(policies.status, 'active'),
        like(policies.createdAt, `${currentYear}%`),
      ),
    );
  const ytd = Math.round((ytdRow.total ?? 0) * rate);

  return { totalEarned, pendingThisMonth, ytd };
}
