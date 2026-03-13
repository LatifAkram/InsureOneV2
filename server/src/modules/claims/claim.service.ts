import { eq, and, desc } from 'drizzle-orm';
import { db } from '../../config/database.js';
import {
  claims,
  claimSteps,
  claimDocuments,
  claimNotes,
  policies,
  activities,
} from '../../db/schema/index.js';
import { genId, genClaimNumber } from '../../utils/id.js';
import { ApiError } from '../../utils/api-error.js';
import type {
  FileClaimBody,
  UploadClaimDocBody,
  AddNoteBody,
  ListClaimsQuery,
} from './claim.validators.js';

// ---------- helpers ----------

async function verifyClaimOwnership(claimId: string, userId: string) {
  const [claim] = await db
    .select()
    .from(claims)
    .where(eq(claims.id, claimId));

  if (!claim) throw ApiError.notFound('Claim not found');
  if (claim.userId !== userId) throw ApiError.forbidden('Access denied');
  return claim;
}

// ---------- claims ----------

export async function getUserClaims(
  userId: string,
  filters?: ListClaimsQuery,
) {
  const conditions = [eq(claims.userId, userId)];

  if (filters?.status) {
    conditions.push(eq(claims.status, filters.status));
  }
  if (filters?.policyId) {
    conditions.push(eq(claims.policyId, filters.policyId));
  }

  const rows = await db
    .select()
    .from(claims)
    .where(and(...conditions))
    .orderBy(desc(claims.createdAt));

  return rows;
}

export async function getClaimDetail(claimId: string, userId: string) {
  const claim = await verifyClaimOwnership(claimId, userId);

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

  return { ...claim, steps, documents, notes };
}

export async function fileClaim(userId: string, data: FileClaimBody) {
  // Verify the user owns the policy
  const [policy] = await db
    .select()
    .from(policies)
    .where(eq(policies.id, data.policyId));

  if (!policy) throw ApiError.notFound('Policy not found');
  if (policy.userId !== userId)
    throw ApiError.forbidden('You do not own this policy');

  const id = genId();
  const claimNumber = genClaimNumber();
  const now = new Date().toISOString();

  await db.insert(claims).values({
    id,
    userId,
    policyId: data.policyId,
    claimNumber,
    type: data.type,
    description: data.description,
    incidentDate: data.incidentDate,
    incidentLocation: data.incidentLocation ?? null,
    filedDate: now,
    amountClaimed: data.amountClaimed ?? 0,
    status: 'reported',
    createdAt: now,
    updatedAt: now,
  });

  // Create default 5 steps
  const defaultSteps = [
    { label: 'Filed', status: 'completed' as const, sortOrder: 0 },
    { label: 'Under Review', status: 'active' as const, sortOrder: 1 },
    { label: 'Damage Assessment', status: 'pending' as const, sortOrder: 2 },
    { label: 'Approval', status: 'pending' as const, sortOrder: 3 },
    { label: 'Settlement', status: 'pending' as const, sortOrder: 4 },
  ];

  for (const step of defaultSteps) {
    await db.insert(claimSteps).values({
      id: genId(),
      claimId: id,
      label: step.label,
      status: step.status,
      completedAt: step.status === 'completed' ? now : null,
      sortOrder: step.sortOrder,
    });
  }

  // Add activity
  await db.insert(activities).values({
    id: genId(),
    userId,
    entityType: 'claim',
    entityId: id,
    title: 'Claim filed',
    description: `Filed claim ${claimNumber} for ${data.type}`,
    color: 'purple',
    createdAt: now,
  });

  const [claim] = await db.select().from(claims).where(eq(claims.id, id));
  const steps = await db
    .select()
    .from(claimSteps)
    .where(eq(claimSteps.claimId, id))
    .orderBy(claimSteps.sortOrder);

  return { ...claim, steps };
}

// ---------- documents ----------

export async function uploadClaimDocument(
  claimId: string,
  userId: string,
  data: UploadClaimDocBody,
) {
  await verifyClaimOwnership(claimId, userId);

  const id = genId();
  const now = new Date().toISOString();

  await db.insert(claimDocuments).values({
    id,
    claimId,
    type: data.type,
    filename: data.filename,
    fileType: data.fileType ?? null,
    fileSize: data.fileSize ?? 0,
    storagePath: `/uploads/claims/${claimId}/${data.filename}`,
    uploadedAt: now,
  });

  const [doc] = await db
    .select()
    .from(claimDocuments)
    .where(eq(claimDocuments.id, id));

  return doc;
}

// ---------- notes ----------

export async function addClaimNote(
  claimId: string,
  userId: string,
  data: AddNoteBody,
) {
  await verifyClaimOwnership(claimId, userId);

  const id = genId();
  const now = new Date().toISOString();

  await db.insert(claimNotes).values({
    id,
    claimId,
    authorType: 'customer',
    authorId: userId,
    content: data.content,
    createdAt: now,
  });

  const [note] = await db
    .select()
    .from(claimNotes)
    .where(eq(claimNotes.id, id));

  return note;
}

// ---------- settlement ----------

export async function acceptSettlement(claimId: string, userId: string) {
  const claim = await verifyClaimOwnership(claimId, userId);

  if (claim.status !== 'approved') {
    throw ApiError.badRequest('Claim is not in approved status');
  }

  const now = new Date().toISOString();

  await db
    .update(claims)
    .set({ status: 'paid', updatedAt: now })
    .where(eq(claims.id, claimId));

  await db.insert(activities).values({
    id: genId(),
    userId,
    entityType: 'claim',
    entityId: claimId,
    title: 'Settlement accepted',
    description: `Accepted settlement for claim ${claim.claimNumber}`,
    color: 'green',
    createdAt: now,
  });

  const [updated] = await db
    .select()
    .from(claims)
    .where(eq(claims.id, claimId));

  return updated;
}

export async function rejectSettlement(claimId: string, userId: string) {
  const claim = await verifyClaimOwnership(claimId, userId);

  if (claim.status !== 'approved') {
    throw ApiError.badRequest('Claim is not in approved status');
  }

  const now = new Date().toISOString();

  await db
    .update(claims)
    .set({ status: 'review', updatedAt: now })
    .where(eq(claims.id, claimId));

  await db.insert(activities).values({
    id: genId(),
    userId,
    entityType: 'claim',
    entityId: claimId,
    title: 'Settlement rejected',
    description: `Rejected settlement for claim ${claim.claimNumber}`,
    color: 'red',
    createdAt: now,
  });

  const [updated] = await db
    .select()
    .from(claims)
    .where(eq(claims.id, claimId));

  return updated;
}
