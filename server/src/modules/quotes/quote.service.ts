import { eq, and, desc, inArray } from 'drizzle-orm';
import { db } from '../../config/database.js';
import {
  quotes,
  quotePlans,
  policies,
  activities,
} from '../../db/schema/index.js';
import { genId, genPolicyNumber } from '../../utils/id.js';
import { ApiError } from '../../utils/api-error.js';
import type { StartQuoteBody } from './quote.validators.js';

// ---------- plan pricing (annual, in cents) ----------

type QuoteType = StartQuoteBody['type'];

const PLAN_PRICING: Record<QuoteType, { Basic: number; Standard: number; Premium: number }> = {
  auto:         { Basic:  80_000, Standard: 120_000, Premium: 180_000 },
  home:         { Basic: 120_000, Standard: 200_000, Premium: 320_000 },
  health:       { Basic: 360_000, Standard: 600_000, Premium: 960_000 },
  life:         { Basic:  60_000, Standard: 120_000, Premium: 240_000 },
  travel:       { Basic:  20_000, Standard:  40_000, Premium:  80_000 },
  bike:         { Basic:  30_000, Standard:  50_000, Premium:  90_000 },
  workers_comp: { Basic: 240_000, Standard: 480_000, Premium: 840_000 },
};

const PLAN_FEATURES: Record<string, string[]> = {
  Basic: [
    'Liability coverage',
    'Basic collision protection',
    '24/7 claims hotline',
  ],
  Standard: [
    'Everything in Basic',
    'Comprehensive coverage',
    'Roadside assistance',
    'Rental car reimbursement',
  ],
  Premium: [
    'Everything in Standard',
    'Zero deductible option',
    'New-for-old replacement',
    'Personal injury protection',
    'Dedicated claims agent',
  ],
};

const DEDUCTIBLES: Record<string, number> = {
  Basic: 100_000,     // $1000
  Standard: 50_000,   // $500
  Premium: 25_000,    // $250
};

const COVERAGE_LIMITS: Record<string, number> = {
  Basic: 5_000_000,     // $50k
  Standard: 15_000_000, // $150k
  Premium: 50_000_000,  // $500k
};

// ---------- service ----------

export async function getUserQuotes(userId: string) {
  const userQuotes = await db
    .select()
    .from(quotes)
    .where(eq(quotes.userId, userId))
    .orderBy(desc(quotes.createdAt));

  if (userQuotes.length === 0) return [];

  const quoteIds = userQuotes.map((q) => q.id);
  const allPlans = await db
    .select()
    .from(quotePlans)
    .where(inArray(quotePlans.quoteId, quoteIds));

  return userQuotes.map((q) => ({
    ...q,
    plans: allPlans
      .filter((p) => p.quoteId === q.id)
      .map((p) => ({
        ...p,
        features: typeof p.features === 'string' ? JSON.parse(p.features) : p.features,
      })),
  }));
}

export async function startQuote(userId: string, data: StartQuoteBody) {
  const quoteId = genId();
  const now = new Date();
  const expiresAt = new Date(now);
  expiresAt.setDate(expiresAt.getDate() + 30);

  // Create quote in pending state
  await db.insert(quotes).values({
    id: quoteId,
    userId,
    type: data.type,
    status: 'pending',
    profileData: JSON.stringify(data.profileData),
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  });

  // Generate 3 plans
  const pricing = PLAN_PRICING[data.type];
  const planNames = ['Basic', 'Standard', 'Premium'] as const;

  const planRows = planNames.map((name) => ({
    id: genId(),
    quoteId,
    planName: name,
    premium: pricing[name],
    premiumFrequency: 'yearly' as const,
    deductible: DEDUCTIBLES[name]!,
    coverageLimit: COVERAGE_LIMITS[name]!,
    features: JSON.stringify(PLAN_FEATURES[name]),
    recommended: name === 'Standard',
  }));

  for (const row of planRows) {
    await db.insert(quotePlans).values(row);
  }

  // Update status to ready
  await db
    .update(quotes)
    .set({ status: 'ready' })
    .where(eq(quotes.id, quoteId));

  const [quote] = await db
    .select()
    .from(quotes)
    .where(eq(quotes.id, quoteId));

  const plans = await db
    .select()
    .from(quotePlans)
    .where(eq(quotePlans.quoteId, quoteId));

  return { quote, plans };
}

export async function getQuoteDetail(quoteId: string, userId: string) {
  const [quote] = await db
    .select()
    .from(quotes)
    .where(and(eq(quotes.id, quoteId), eq(quotes.userId, userId)));

  if (!quote) throw ApiError.notFound('Quote not found');

  const rawPlans = await db
    .select()
    .from(quotePlans)
    .where(eq(quotePlans.quoteId, quoteId));

  const plans = rawPlans.map((p) => ({
    ...p,
    features: typeof p.features === 'string' ? JSON.parse(p.features) : p.features,
  }));

  return { quote, plans };
}

export async function convertQuoteToPolicy(
  quoteId: string,
  userId: string,
  planId: string,
) {
  const [quote] = await db
    .select()
    .from(quotes)
    .where(and(eq(quotes.id, quoteId), eq(quotes.userId, userId)));

  if (!quote) throw ApiError.notFound('Quote not found');

  if (quote.status === 'converted') {
    throw ApiError.badRequest('Quote has already been converted to a policy');
  }

  if (quote.status === 'expired') {
    throw ApiError.badRequest('Quote has expired');
  }

  const [plan] = await db
    .select()
    .from(quotePlans)
    .where(
      and(eq(quotePlans.id, planId), eq(quotePlans.quoteId, quoteId)),
    );

  if (!plan) throw ApiError.notFound('Plan not found for this quote');

  // Create policy from plan
  const policyId = genId();
  const now = new Date();
  const validUntil = new Date(now);
  validUntil.setFullYear(validUntil.getFullYear() + 1);

  const typeLabels: Record<string, string> = {
    auto: 'Auto Insurance',
    home: 'Home Insurance',
    health: 'Health Insurance',
    life: 'Life Insurance',
    travel: 'Travel Insurance',
    bike: 'Bike Insurance',
    workers_comp: 'Workers Compensation',
  };

  await db.insert(policies).values({
    id: policyId,
    userId,
    type: quote.type,
    displayName: `${typeLabels[quote.type] ?? quote.type} — ${plan.planName}`,
    policyNumber: genPolicyNumber(),
    status: 'active',
    premium: plan.premium,
    premiumFrequency: plan.premiumFrequency,
    deductible: plan.deductible,
    coverageLimit: plan.coverageLimit,
    validFrom: now.toISOString(),
    validUntil: validUntil.toISOString(),
    autoRenew: true,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  });

  // Mark quote as converted
  await db
    .update(quotes)
    .set({ status: 'converted' })
    .where(eq(quotes.id, quoteId));

  // Add activity
  await db.insert(activities).values({
    id: genId(),
    userId,
    entityType: 'policy',
    entityId: policyId,
    title: 'New policy created',
    description: `Converted ${quote.type} quote to ${plan.planName} policy`,
    color: 'green',
  });

  const [policy] = await db
    .select()
    .from(policies)
    .where(eq(policies.id, policyId));

  return policy;
}
