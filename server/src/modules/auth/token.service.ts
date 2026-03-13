import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { eq, and } from 'drizzle-orm';
import { db } from '../../config/database.js';
import { refreshTokens } from '../../db/schema/index.js';
import { env } from '../../config/env.js';
import { genId } from '../../utils/id.js';
import { ApiError } from '../../utils/api-error.js';

type Role = 'customer' | 'agent';

export function generateAccessToken(sub: string, role: Role): string {
  return jwt.sign({ sub, role }, env.JWT_SECRET, {
    expiresIn: env.JWT_ACCESS_TTL,
  });
}

export async function generateRefreshToken(
  sub: string,
  role: Role,
): Promise<string> {
  const rawToken = crypto.randomBytes(48).toString('hex');
  const tokenHash = crypto
    .createHash('sha256')
    .update(rawToken)
    .digest('hex');

  const expiresAt = new Date(
    Date.now() + env.JWT_REFRESH_TTL * 1000,
  ).toISOString();

  await db.insert(refreshTokens).values({
    id: genId(),
    tokenHash,
    userId: role === 'customer' ? sub : null,
    agentId: role === 'agent' ? sub : null,
    expiresAt,
    revoked: false,
    createdAt: new Date().toISOString(),
  });

  return rawToken;
}

export async function refreshTokenPair(
  oldToken: string,
): Promise<{ accessToken: string; refreshToken: string }> {
  const oldHash = crypto
    .createHash('sha256')
    .update(oldToken)
    .digest('hex');

  const [existing] = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.tokenHash, oldHash));

  if (!existing) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  if (existing.revoked) {
    throw new ApiError(401, 'Refresh token has been revoked');
  }

  if (new Date(existing.expiresAt) < new Date()) {
    throw new ApiError(401, 'Refresh token has expired');
  }

  // Revoke old token
  await db
    .update(refreshTokens)
    .set({ revoked: true })
    .where(eq(refreshTokens.id, existing.id));

  const role: Role = existing.userId ? 'customer' : 'agent';
  const sub = (existing.userId ?? existing.agentId) as string;

  const accessToken = generateAccessToken(sub, role);
  const refreshToken = await generateRefreshToken(sub, role);

  return { accessToken, refreshToken };
}

export async function revokeAllTokens(
  userId?: string,
  agentId?: string,
): Promise<void> {
  if (userId) {
    await db
      .update(refreshTokens)
      .set({ revoked: true })
      .where(
        and(
          eq(refreshTokens.userId, userId),
          eq(refreshTokens.revoked, false),
        ),
      );
  }

  if (agentId) {
    await db
      .update(refreshTokens)
      .set({ revoked: true })
      .where(
        and(
          eq(refreshTokens.agentId, agentId),
          eq(refreshTokens.revoked, false),
        ),
      );
  }
}
