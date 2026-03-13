import bcrypt from 'bcrypt';
import { eq, or } from 'drizzle-orm';
import { db } from '../../config/database.js';
import { users, agents } from '../../db/schema/index.js';
import { genId } from '../../utils/id.js';
import { ApiError } from '../../utils/api-error.js';
import { logger } from '../../utils/logger.js';
import { sendOTP, verifyOTP } from '../../utils/otp.js';
import {
  generateAccessToken,
  generateRefreshToken,
  revokeAllTokens,
} from './token.service.js';
import type {
  RegisterInput,
  AgentRegisterInput,
  UpdateProfileInput,
} from './auth.validators.js';

const SALT_ROUNDS = 12;

// ---------- helpers ----------

function stripPassword<T extends Record<string, unknown>>(
  row: T,
): Omit<T, 'passwordHash'> {
  const { passwordHash: _, ...rest } = row;
  return rest;
}

// ---------- customer ----------

export async function registerCustomer(data: RegisterInput) {
  // Check uniqueness
  if (data.email) {
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email));
    if (existing) throw new ApiError(409, 'Email already in use');
  }

  if (data.username) {
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.username, data.username));
    if (existing) throw new ApiError(409, 'Username already in use');
  }

  if (data.phone) {
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.phone, data.phone));
    if (existing) throw new ApiError(409, 'Phone number already in use');
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
  const id = genId();
  const now = new Date().toISOString();

  await db.insert(users).values({
    id,
    email: data.email ?? null,
    phone: data.phone ?? null,
    username: data.username ?? null,
    passwordHash,
    name: data.name,
    address: data.address ?? null,
    city: data.city ?? null,
    state: data.state ?? null,
    zip: data.zip ?? null,
    dateOfBirth: data.dateOfBirth ?? null,
    role: 'customer',
    createdAt: now,
    updatedAt: now,
  });

  // Generate mock data for the new user (policies, claims, etc.)
  try {
    const { generateUserMockData } = await import(
      '../../utils/mock-data-generator.js'
    );
    await generateUserMockData(id, data.name);
  } catch (err) {
    logger.warn(`Mock data generator not available — skipping: ${err}`);
  }

  const [user] = await db.select().from(users).where(eq(users.id, id));

  const accessToken = generateAccessToken(id, 'customer');
  const refreshToken = await generateRefreshToken(id, 'customer');

  return { user: stripPassword(user), accessToken, refreshToken };
}

export async function loginCustomer(identifier: string, password: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(
      or(eq(users.email, identifier), eq(users.username, identifier)),
    );

  if (!user) throw new ApiError(401, 'Invalid credentials');

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new ApiError(401, 'Invalid credentials');

  const accessToken = generateAccessToken(user.id, 'customer');
  const refreshToken = await generateRefreshToken(user.id, 'customer');

  return { user: stripPassword(user), accessToken, refreshToken };
}

export async function sendCustomerOTP(phone: string) {
  await sendOTP(phone);
}

export async function verifyCustomerOTP(phone: string, code: string) {
  const valid = await verifyOTP(phone, code);
  if (!valid) throw new ApiError(401, 'Invalid or expired OTP');

  let [user] = await db
    .select()
    .from(users)
    .where(eq(users.phone, phone));

  if (!user) {
    // Auto-create user from phone verification
    const id = genId();
    const now = new Date().toISOString();

    await db.insert(users).values({
      id,
      phone,
      phoneVerified: true,
      passwordHash: '',
      name: '',
      role: 'customer',
      createdAt: now,
      updatedAt: now,
    });

    [user] = await db.select().from(users).where(eq(users.id, id));
  } else {
    await db
      .update(users)
      .set({ phoneVerified: true, updatedAt: new Date().toISOString() })
      .where(eq(users.id, user.id));
    [user] = await db.select().from(users).where(eq(users.id, user.id));
  }

  const accessToken = generateAccessToken(user.id, 'customer');
  const refreshToken = await generateRefreshToken(user.id, 'customer');

  return { user: stripPassword(user), accessToken, refreshToken };
}

// ---------- agent ----------

export async function registerAgent(data: AgentRegisterInput) {
  const [existing] = await db
    .select()
    .from(agents)
    .where(eq(agents.email, data.email));
  if (existing) throw new ApiError(409, 'Agent email already in use');

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
  const id = genId();
  const now = new Date().toISOString();

  await db.insert(agents).values({
    id,
    email: data.email,
    passwordHash,
    name: data.name,
    licenseNumber: data.licenseNumber ?? null,
    licenseState: data.licenseState ?? null,
    region: data.region ?? null,
    agencyName: data.agencyName ?? null,
    phone: data.phone ?? null,
    status: 'active',
    createdAt: now,
  });

  const [agent] = await db.select().from(agents).where(eq(agents.id, id));

  const accessToken = generateAccessToken(id, 'agent');
  const refreshToken = await generateRefreshToken(id, 'agent');

  return { agent: stripPassword(agent), accessToken, refreshToken };
}

export async function loginAgent(email: string, password: string) {
  const [agent] = await db
    .select()
    .from(agents)
    .where(eq(agents.email, email));

  if (!agent) throw new ApiError(401, 'Invalid credentials');
  if (agent.status === 'inactive')
    throw new ApiError(403, 'Agent account is inactive');

  const valid = await bcrypt.compare(password, agent.passwordHash);
  if (!valid) throw new ApiError(401, 'Invalid credentials');

  const accessToken = generateAccessToken(agent.id, 'agent');
  const refreshToken = await generateRefreshToken(agent.id, 'agent');

  return { agent: stripPassword(agent), accessToken, refreshToken };
}

// ---------- profile ----------

export async function getProfile(userId: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId));

  if (!user) throw new ApiError(404, 'User not found');
  return stripPassword(user);
}

export async function updateProfile(
  userId: string,
  data: UpdateProfileInput,
) {
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId));
  if (!existing) throw new ApiError(404, 'User not found');

  await db
    .update(users)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(users.id, userId));

  const [updated] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId));

  return stripPassword(updated);
}

export async function getAgentProfile(agentId: string) {
  const [agent] = await db
    .select()
    .from(agents)
    .where(eq(agents.id, agentId));

  if (!agent) throw new ApiError(404, 'Agent not found');
  return stripPassword(agent);
}

// ---------- logout ----------

export async function logout(userId?: string, agentId?: string) {
  await revokeAllTokens(userId, agentId);
}
