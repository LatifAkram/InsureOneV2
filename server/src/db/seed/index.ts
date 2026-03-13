import { db } from '../../config/database.js'
import { users, agents, policies, claims } from '../../db/schema/index.js'
import { eq } from 'drizzle-orm'
import { genId } from '../../utils/id.js'
import { logger } from '../../utils/logger.js'
import { generateUserMockData } from '../../utils/mock-data-generator.js'
import { initDatabase } from '../../db/schema/init.js'
import bcrypt from 'bcrypt'

async function seed() {
  logger.info('Initializing database tables...')
  await initDatabase()
  logger.info('Seeding database...')

  // Create demo customer
  const demoUserId = genId()
  const passwordHash = await bcrypt.hash('password123', 10)

  await db.insert(users).values({
    id: demoUserId,
    email: 'demo@insureone.com',
    username: 'demo',
    passwordHash,
    name: 'John Mitchell',
    address: '1234 Oak Street',
    city: 'Austin',
    state: 'TX',
    zip: '78701',
    dateOfBirth: '1985-06-15',
    ssnLastFour: '4829',
    role: 'customer',
    emailVerified: true,
    phoneVerified: false,
    phone: '+15551234567',
  }).onConflictDoNothing()

  // Generate mock data for demo user
  await generateUserMockData(demoUserId, 'John Mitchell')

  // Create demo agent
  const demoAgentId = genId()
  await db.insert(agents).values({
    id: demoAgentId,
    email: 'agent@insureone.com',
    passwordHash,
    name: 'Sarah Thompson',
    licenseNumber: 'AG-2024-78456',
    licenseState: 'TX',
    region: 'Southwest',
    agencyName: 'InsureOne Premier Agency',
    phone: '+15559876543',
    commissionRate: 0.12,
    status: 'active',
  }).onConflictDoNothing()

  // Create second demo customer assigned to agent
  const demoUser2Id = genId()
  await db.insert(users).values({
    id: demoUser2Id,
    email: 'jane@insureone.com',
    username: 'janedoe',
    passwordHash,
    name: 'Jane Rivera',
    address: '567 Maple Ave',
    city: 'Dallas',
    state: 'TX',
    zip: '75201',
    dateOfBirth: '1990-03-22',
    ssnLastFour: '7163',
    role: 'customer',
    emailVerified: true,
    phone: '+15552345678',
  }).onConflictDoNothing()

  await generateUserMockData(demoUser2Id, 'Jane Rivera')

  // Assign all policies from both demo users to the demo agent
  await db.update(policies).set({ agentId: demoAgentId }).where(eq(policies.userId, demoUserId))
  await db.update(policies).set({ agentId: demoAgentId }).where(eq(policies.userId, demoUser2Id))

  // Assign claims to agent
  await db.update(claims).set({ assignedAgentId: demoAgentId }).where(eq(claims.userId, demoUserId))
  await db.update(claims).set({ assignedAgentId: demoAgentId }).where(eq(claims.userId, demoUser2Id))

  logger.info('Assigned demo users to agent')
  logger.info('Seed complete!')
  logger.info('Demo customer: demo@insureone.com / password123')
  logger.info('Demo agent: agent@insureone.com / password123')
  process.exit(0)
}

seed().catch((err) => {
  logger.error(err, 'Seed failed')
  process.exit(1)
})
