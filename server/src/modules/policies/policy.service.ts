import { eq, and, desc } from 'drizzle-orm';
import { db } from '../../config/database.js';
import {
  policies,
  policyCoverages,
  policyDocuments,
  endorsements,
  activities,
} from '../../db/schema/index.js';
import { genId } from '../../utils/id.js';
import { ApiError } from '../../utils/api-error.js';
import type {
  ListPoliciesQuery,
  EndorsementBody,
  DocumentUploadBody,
} from './policy.validators.js';

// ---------- helpers ----------

async function verifyPolicyOwnership(policyId: string, userId: string) {
  const [policy] = await db
    .select()
    .from(policies)
    .where(eq(policies.id, policyId));

  if (!policy) throw ApiError.notFound('Policy not found');
  if (policy.userId !== userId) throw ApiError.forbidden('Access denied');
  return policy;
}

// ---------- policies ----------

export async function getUserPolicies(
  userId: string,
  filters?: ListPoliciesQuery,
) {
  const conditions = [eq(policies.userId, userId)];

  if (filters?.type) {
    conditions.push(eq(policies.type, filters.type));
  }
  if (filters?.status) {
    conditions.push(eq(policies.status, filters.status));
  }

  const rows = await db
    .select()
    .from(policies)
    .where(and(...conditions))
    .orderBy(desc(policies.createdAt));

  return rows;
}

export async function getPolicyDetail(policyId: string, userId: string) {
  const policy = await verifyPolicyOwnership(policyId, userId);

  const coverages = await db
    .select()
    .from(policyCoverages)
    .where(eq(policyCoverages.policyId, policyId));

  const documents = await db
    .select()
    .from(policyDocuments)
    .where(eq(policyDocuments.policyId, policyId));

  const policyEndorsements = await db
    .select()
    .from(endorsements)
    .where(eq(endorsements.policyId, policyId))
    .orderBy(desc(endorsements.createdAt));

  return { ...policy, coverages, documents, endorsements: policyEndorsements };
}

// ---------- endorsements ----------

export async function requestEndorsement(
  policyId: string,
  userId: string,
  data: EndorsementBody,
) {
  await verifyPolicyOwnership(policyId, userId);

  const id = genId();
  const now = new Date().toISOString();

  await db.insert(endorsements).values({
    id,
    policyId,
    requestedBy: userId,
    type: data.type,
    description: data.description,
    status: 'pending',
    effectiveDate: data.effectiveDate ?? null,
    createdAt: now,
  });

  await db.insert(activities).values({
    id: genId(),
    userId,
    entityType: 'endorsement',
    entityId: id,
    title: 'Endorsement requested',
    description: `Requested ${data.type.replace(/_/g, ' ')} endorsement`,
    color: 'blue',
    createdAt: now,
  });

  const [endorsement] = await db
    .select()
    .from(endorsements)
    .where(eq(endorsements.id, id));

  return endorsement;
}

export async function getPolicyEndorsements(
  policyId: string,
  userId: string,
) {
  await verifyPolicyOwnership(policyId, userId);

  const rows = await db
    .select()
    .from(endorsements)
    .where(eq(endorsements.policyId, policyId))
    .orderBy(desc(endorsements.createdAt));

  return rows;
}

// ---------- coverages ----------

export async function getPolicyCoverages(policyId: string, userId: string) {
  await verifyPolicyOwnership(policyId, userId);

  const rows = await db
    .select()
    .from(policyCoverages)
    .where(eq(policyCoverages.policyId, policyId));

  return rows;
}

// ---------- documents ----------

export async function getPolicyDocuments(policyId: string, userId: string) {
  await verifyPolicyOwnership(policyId, userId);

  const rows = await db
    .select()
    .from(policyDocuments)
    .where(eq(policyDocuments.policyId, policyId));

  return rows;
}

export async function uploadDocument(
  policyId: string,
  userId: string,
  data: DocumentUploadBody,
) {
  await verifyPolicyOwnership(policyId, userId);

  const id = genId();
  const now = new Date().toISOString();

  await db.insert(policyDocuments).values({
    id,
    policyId,
    type: data.type,
    filename: data.filename,
    fileSize: data.fileSize ?? 0,
    storagePath: `/uploads/policies/${policyId}/${data.filename}`,
    uploadedAt: now,
  });

  const [doc] = await db
    .select()
    .from(policyDocuments)
    .where(eq(policyDocuments.id, id));

  return doc;
}

// ---------- renewal / cancellation / reinstatement ----------

export async function requestRenewal(policyId: string, userId: string) {
  const policy = await verifyPolicyOwnership(policyId, userId);

  const id = genId();
  const now = new Date().toISOString();

  await db.insert(endorsements).values({
    id,
    policyId,
    requestedBy: userId,
    type: 'renew',
    description: `Renewal request for policy ${policy.policyNumber}`,
    status: 'pending',
    createdAt: now,
  });

  await db.insert(activities).values({
    id: genId(),
    userId,
    entityType: 'endorsement',
    entityId: id,
    title: 'Renewal requested',
    description: `Requested renewal for policy ${policy.policyNumber}`,
    color: 'green',
    createdAt: now,
  });

  const [endorsement] = await db
    .select()
    .from(endorsements)
    .where(eq(endorsements.id, id));

  return endorsement;
}

export async function requestCancellation(policyId: string, userId: string) {
  const policy = await verifyPolicyOwnership(policyId, userId);

  const id = genId();
  const now = new Date().toISOString();

  await db.insert(endorsements).values({
    id,
    policyId,
    requestedBy: userId,
    type: 'cancel',
    description: `Cancellation request for policy ${policy.policyNumber}`,
    status: 'pending',
    createdAt: now,
  });

  await db.insert(activities).values({
    id: genId(),
    userId,
    entityType: 'endorsement',
    entityId: id,
    title: 'Cancellation requested',
    description: `Requested cancellation for policy ${policy.policyNumber}`,
    color: 'red',
    createdAt: now,
  });

  const [endorsement] = await db
    .select()
    .from(endorsements)
    .where(eq(endorsements.id, id));

  return endorsement;
}

export async function requestReinstatement(policyId: string, userId: string) {
  const policy = await verifyPolicyOwnership(policyId, userId);

  const id = genId();
  const now = new Date().toISOString();

  await db.insert(endorsements).values({
    id,
    policyId,
    requestedBy: userId,
    type: 'reinstate',
    description: `Reinstatement request for policy ${policy.policyNumber}`,
    status: 'pending',
    createdAt: now,
  });

  await db.insert(activities).values({
    id: genId(),
    userId,
    entityType: 'endorsement',
    entityId: id,
    title: 'Reinstatement requested',
    description: `Requested reinstatement for policy ${policy.policyNumber}`,
    color: 'yellow',
    createdAt: now,
  });

  const [endorsement] = await db
    .select()
    .from(endorsements)
    .where(eq(endorsements.id, id));

  return endorsement;
}
