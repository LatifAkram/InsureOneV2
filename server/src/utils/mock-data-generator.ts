import { db } from '../config/database.js'
import {
  policies,
  policyCoverages,
  policyDocuments,
  endorsements,
  claims,
  claimSteps,
  claimDocuments,
  claimNotes,
  payments,
  paymentMethods,
  invoices,
  activities,
  notifications,
  quotes,
  quotePlans,
} from '../db/schema/index.js'
import { genId, genPolicyNumber, genClaimNumber, genInvoiceNumber } from './id.js'
import { logger } from './logger.js'

// ---------------------------------------------------------------------------
// Seeded PRNG – deterministic per userId
// ---------------------------------------------------------------------------

function createSeededRandom(seed: string): () => number {
  let h = 0
  for (let i = 0; i < seed.length; i++) {
    h = ((h << 5) - h + seed.charCodeAt(i)) | 0
  }
  return () => {
    h = (h * 1664525 + 1013904223) | 0
    return (h >>> 0) / 4294967296
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)]
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min
}

function shuffle<T>(rng: () => number, arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Return an ISO date string offset by `days` from `base` */
function offsetDate(base: Date, days: number): string {
  const d = new Date(base)
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

/** Return just the date portion YYYY-MM-DD */
function dateOnly(iso: string): string {
  return iso.slice(0, 10)
}

// ---------------------------------------------------------------------------
// Coverage definitions per policy type
// ---------------------------------------------------------------------------

const COVERAGE_DEFS: Record<string, { name: string; desc: string; limit: number; deductible: number }[]> = {
  auto: [
    { name: 'Bodily Injury Liability', desc: 'Covers injuries you cause to others in an accident', limit: 10000000, deductible: 0 },
    { name: 'Property Damage', desc: 'Covers damage to other vehicles and property', limit: 5000000, deductible: 50000 },
    { name: 'Collision', desc: 'Covers damage to your vehicle from a collision', limit: 5000000, deductible: 100000 },
    { name: 'Comprehensive', desc: 'Covers non-collision events like theft, weather, or vandalism', limit: 5000000, deductible: 50000 },
    { name: 'Uninsured Motorist', desc: 'Protection when the other driver has no insurance', limit: 10000000, deductible: 0 },
    { name: 'Medical Payments', desc: 'Covers medical expenses for you and passengers', limit: 500000, deductible: 0 },
  ],
  home: [
    { name: 'Dwelling Coverage', desc: 'Covers the physical structure of your home', limit: 35000000, deductible: 200000 },
    { name: 'Personal Property', desc: 'Covers belongings inside your home', limit: 15000000, deductible: 100000 },
    { name: 'Liability Protection', desc: 'Covers legal liability for injuries on your property', limit: 30000000, deductible: 0 },
    { name: 'Additional Living Expenses', desc: 'Covers temporary housing if your home is uninhabitable', limit: 10000000, deductible: 0 },
    { name: 'Medical Payments to Others', desc: 'Covers medical bills for guests injured on your property', limit: 500000, deductible: 0 },
  ],
  health: [
    { name: 'Hospital Coverage', desc: 'Covers inpatient hospital stays and procedures', limit: 100000000, deductible: 250000 },
    { name: 'Prescription Drugs', desc: 'Covers prescription medication costs', limit: 5000000, deductible: 2000 },
    { name: 'Emergency Services', desc: 'Covers emergency room visits and ambulance', limit: 50000000, deductible: 25000 },
    { name: 'Preventive Care', desc: 'Covers annual physicals and screenings', limit: 10000000, deductible: 0 },
    { name: 'Mental Health', desc: 'Covers counseling and psychiatric services', limit: 10000000, deductible: 5000 },
  ],
  life: [
    { name: 'Death Benefit', desc: 'Lump sum payment to beneficiaries', limit: 50000000, deductible: 0 },
    { name: 'Accidental Death', desc: 'Additional benefit for accidental death', limit: 25000000, deductible: 0 },
    { name: 'Waiver of Premium', desc: 'Waives premiums if you become disabled', limit: 0, deductible: 0 },
    { name: 'Terminal Illness Rider', desc: 'Advance payout if diagnosed with terminal illness', limit: 25000000, deductible: 0 },
  ],
  travel: [
    { name: 'Trip Cancellation', desc: 'Reimburses non-refundable trip costs', limit: 1000000, deductible: 0 },
    { name: 'Medical Emergency Abroad', desc: 'Covers medical treatment while traveling', limit: 10000000, deductible: 10000 },
    { name: 'Baggage Loss', desc: 'Covers lost or damaged luggage', limit: 300000, deductible: 5000 },
    { name: 'Travel Delay', desc: 'Covers accommodation during significant delays', limit: 200000, deductible: 0 },
  ],
  bike: [
    { name: 'Collision Coverage', desc: 'Covers damage to your motorcycle from a collision', limit: 3000000, deductible: 75000 },
    { name: 'Comprehensive', desc: 'Covers theft, fire, and weather damage', limit: 3000000, deductible: 50000 },
    { name: 'Bodily Injury Liability', desc: 'Covers injuries you cause to others', limit: 10000000, deductible: 0 },
    { name: 'Guest Passenger Liability', desc: 'Covers injuries to your passenger', limit: 5000000, deductible: 0 },
  ],
  workers_comp: [
    { name: 'Medical Benefits', desc: 'Covers work-related medical expenses', limit: 100000000, deductible: 0 },
    { name: 'Disability Benefits', desc: 'Covers lost wages during recovery', limit: 20000000, deductible: 0 },
    { name: 'Rehabilitation', desc: 'Covers vocational rehabilitation services', limit: 5000000, deductible: 0 },
    { name: 'Death Benefits', desc: 'Benefits paid to dependents in case of death', limit: 50000000, deductible: 0 },
  ],
}

// ---------------------------------------------------------------------------
// Policy type metadata
// ---------------------------------------------------------------------------

interface PolicyTypeInfo {
  displayName: string
  icon: string
  premiumRange: [number, number] // yearly, in cents
  deductibleRange: [number, number]
  coverageLimitRange: [number, number]
}

const POLICY_TYPES: Record<string, PolicyTypeInfo> = {
  auto: {
    displayName: 'Auto Insurance - Full Coverage',
    icon: 'car',
    premiumRange: [120000, 240000],
    deductibleRange: [50000, 150000],
    coverageLimitRange: [10000000, 30000000],
  },
  home: {
    displayName: 'Homeowners Protection Plus',
    icon: 'home',
    premiumRange: [180000, 360000],
    deductibleRange: [100000, 300000],
    coverageLimitRange: [25000000, 50000000],
  },
  health: {
    displayName: 'Health Insurance - Premium Plan',
    icon: 'heart',
    premiumRange: [480000, 960000],
    deductibleRange: [200000, 500000],
    coverageLimitRange: [50000000, 100000000],
  },
  life: {
    displayName: 'Term Life Insurance - 20 Year',
    icon: 'shield',
    premiumRange: [60000, 180000],
    deductibleRange: [0, 0],
    coverageLimitRange: [25000000, 100000000],
  },
  travel: {
    displayName: 'Travel Insurance - Annual Plan',
    icon: 'plane',
    premiumRange: [20000, 60000],
    deductibleRange: [5000, 25000],
    coverageLimitRange: [1000000, 5000000],
  },
  bike: {
    displayName: 'Motorcycle Insurance - Full Coverage',
    icon: 'bike',
    premiumRange: [80000, 200000],
    deductibleRange: [50000, 150000],
    coverageLimitRange: [5000000, 15000000],
  },
  workers_comp: {
    displayName: "Workers' Compensation Insurance",
    icon: 'briefcase',
    premiumRange: [200000, 500000],
    deductibleRange: [0, 50000],
    coverageLimitRange: [50000000, 100000000],
  },
}

// ---------------------------------------------------------------------------
// Claim data pools
// ---------------------------------------------------------------------------

const CLAIM_TYPES_FOR_POLICY: Record<string, string[]> = {
  auto: ['Collision', 'Theft', 'Vandalism', 'Weather Damage', 'Hit and Run'],
  home: ['Weather Damage', 'Water Damage', 'Theft', 'Fire Damage', 'Property Damage'],
  health: ['Medical', 'Emergency Room', 'Prescription', 'Surgery'],
  life: ['Death Benefit Claim'],
  travel: ['Trip Cancellation', 'Medical Emergency', 'Baggage Loss'],
  bike: ['Collision', 'Theft', 'Vandalism'],
  workers_comp: ['Workplace Injury', 'Occupational Illness'],
}

const CLAIM_DESCRIPTIONS: Record<string, string[]> = {
  Collision: [
    'Rear-ended at intersection of Main St and Oak Ave. Minor damage to rear bumper and trunk.',
    'Side collision in parking lot. Driver door and front fender damaged.',
    'Multi-vehicle accident on I-95 during heavy rain. Front-end damage.',
  ],
  'Weather Damage': [
    'Hailstorm caused multiple dents and cracked windshield.',
    'Fallen tree branch damaged roof and gutters during thunderstorm.',
    'Wind damage to siding and fence during severe storm.',
  ],
  Theft: [
    'Vehicle stolen from apartment complex parking lot overnight.',
    'Break-in through back door. Electronics and jewelry stolen.',
    'Catalytic converter stolen from vehicle parked on street.',
  ],
  Medical: [
    'Emergency appendectomy at St. Mary\'s Hospital.',
    'MRI and physical therapy for lower back injury.',
    'Outpatient surgery for torn meniscus.',
  ],
  'Property Damage': [
    'Burst pipe in basement caused flooding and damage to flooring.',
    'Grease fire in kitchen damaged cabinets and countertop.',
  ],
  Vandalism: [
    'Vehicle keyed in parking garage. Both passenger-side panels scratched.',
    'Windows broken and tires slashed while parked overnight.',
  ],
  'Water Damage': [
    'Washing machine hose burst, flooding laundry room and hallway.',
    'Roof leak during heavy rain caused ceiling and drywall damage.',
  ],
  'Fire Damage': [
    'Electrical fire in garage. Significant damage to wall and stored items.',
  ],
  'Trip Cancellation': [
    'Flight cancelled due to airline strike. Non-refundable hotel and excursions.',
  ],
  'Medical Emergency': [
    'Food poisoning requiring hospitalization while abroad in Mexico.',
  ],
  'Baggage Loss': [
    'Luggage lost during connecting flight. Bag not recovered after 7 days.',
  ],
  'Hit and Run': [
    'Vehicle struck while parked on residential street. No witnesses.',
  ],
  'Emergency Room': [
    'Severe allergic reaction requiring epinephrine and overnight observation.',
  ],
  Prescription: [
    'Ongoing prescription for specialty medication not covered under formulary.',
  ],
  Surgery: [
    'Scheduled knee replacement surgery at Regional Medical Center.',
  ],
  'Death Benefit Claim': [
    'Filing for death benefit following policyholder passing.',
  ],
  'Workplace Injury': [
    'Employee slipped on wet floor in warehouse, fracturing wrist.',
  ],
  'Occupational Illness': [
    'Repetitive strain injury from assembly line work over 3 years.',
  ],
}

const ADJUSTER_NAMES = [
  'Michael Torres', 'Sarah Mitchell', 'James Patel', 'Lisa Nakamura',
  'Robert Chen', 'Amanda Foster', 'David Okafor', 'Jennifer Reyes',
]

const REPAIR_SHOPS = [
  'Premier Auto Body', 'Caliber Collision', 'Service King', 'ABRA Auto Body',
  'Gerber Collision', 'Maaco Collision Repair', 'Joe Hudson\'s Collision',
]

const INCIDENT_LOCATIONS = [
  '1234 Main Street, Springfield, IL 62704',
  'Intersection of Elm St & 5th Ave, Austin, TX 78701',
  'I-95 Northbound near Exit 42, Hartford, CT 06103',
  '567 Oak Drive, Portland, OR 97201',
  'Walmart Parking Lot, 890 Commerce Blvd, Charlotte, NC 28202',
  '2100 Riverside Dr, Nashville, TN 37203',
  '345 Pine Lane, Denver, CO 80202',
]

// ---------------------------------------------------------------------------
// Main generator
// ---------------------------------------------------------------------------

export async function generateUserMockData(userId: string, userName: string): Promise<void> {
  try {
    const rng = createSeededRandom(userId)
    const now = new Date()

    // -----------------------------------------------------------------------
    // 1. Determine which policy types to create (4-6, always auto + home)
    // -----------------------------------------------------------------------
    const extraTypes = shuffle(rng, ['health', 'life', 'travel', 'bike', 'workers_comp'])
    const numExtra = randInt(rng, 2, 4)
    const policyTypes = ['auto', 'home', ...extraTypes.slice(0, numExtra)]

    // We will collect generated IDs for cross-referencing
    const createdPolicies: { id: string; type: string; policyNumber: string; premium: number; status: string; validFrom: string; validUntil: string }[] = []

    // -----------------------------------------------------------------------
    // 2. Create Policies + Coverages + Documents
    // -----------------------------------------------------------------------
    for (let pi = 0; pi < policyTypes.length; pi++) {
      const pType = policyTypes[pi]
      const info = POLICY_TYPES[pType]

      // Determine status – most active, 1 expired, maybe 1 pending
      let status: 'active' | 'expired' | 'pending' | 'cancelled' | 'lapsed' = 'active'
      if (pi === policyTypes.length - 1) status = 'expired'
      if (pi === policyTypes.length - 2 && policyTypes.length >= 5) status = 'pending'

      const premium = randInt(rng, info.premiumRange[0], info.premiumRange[1])
      const deductible = randInt(rng, info.deductibleRange[0], info.deductibleRange[1])
      const coverageLimit = randInt(rng, info.coverageLimitRange[0], info.coverageLimitRange[1])

      // validFrom: random 1-2 years ago
      const daysAgo = randInt(rng, 365, 730)
      const validFrom = offsetDate(now, -daysAgo)
      const validUntil = offsetDate(now, -daysAgo + 365)

      // For expired policies, keep dates as-is (in the past). For active, shift to recent.
      let actualFrom = validFrom
      let actualUntil = validUntil
      if (status === 'active') {
        const activeDaysAgo = randInt(rng, 30, 300)
        actualFrom = offsetDate(now, -activeDaysAgo)
        actualUntil = offsetDate(now, 365 - activeDaysAgo)
      } else if (status === 'pending') {
        const pendingDaysAhead = randInt(rng, 5, 30)
        actualFrom = offsetDate(now, pendingDaysAhead)
        actualUntil = offsetDate(now, pendingDaysAhead + 365)
      }

      const policyId = genId()
      const policyNumber = genPolicyNumber()
      const createdAt = offsetDate(new Date(actualFrom), -randInt(rng, 1, 14))

      await db.insert(policies).values({
        id: policyId,
        userId,
        type: pType as any,
        displayName: info.displayName,
        policyNumber,
        status,
        premium,
        premiumFrequency: 'yearly',
        deductible,
        coverageLimit,
        validFrom: dateOnly(actualFrom),
        validUntil: dateOnly(actualUntil),
        autoRenew: rng() > 0.2,
        icon: info.icon,
        createdAt,
        updatedAt: createdAt,
      })

      createdPolicies.push({ id: policyId, type: pType, policyNumber, premium, status, validFrom: actualFrom, validUntil: actualUntil })

      // Coverages (3-6 per policy)
      const covDefs = COVERAGE_DEFS[pType] ?? []
      const numCov = Math.min(covDefs.length, randInt(rng, 3, 6))
      const selectedCovs = shuffle(rng, covDefs).slice(0, numCov)
      for (const cov of selectedCovs) {
        await db.insert(policyCoverages).values({
          id: genId(),
          policyId,
          name: cov.name,
          description: cov.desc,
          limitAmount: cov.limit,
          deductibleAmount: cov.deductible,
          isIncluded: true,
        })
      }

      // Documents (1-2 per policy)
      const docTypes: Array<'declaration' | 'id_card'> = ['declaration']
      if (rng() > 0.3) docTypes.push('id_card')
      for (const dt of docTypes) {
        const filename = dt === 'declaration'
          ? `${pType}_declaration_${policyNumber}.pdf`
          : `${pType}_id_card_${policyNumber}.pdf`
        await db.insert(policyDocuments).values({
          id: genId(),
          policyId,
          type: dt,
          filename,
          fileSize: randInt(rng, 50000, 500000),
          storagePath: `/documents/policies/${policyId}/${filename}`,
          uploadedAt: createdAt,
        })
      }
    }

    // -----------------------------------------------------------------------
    // 3. Endorsements (1-2 on random policies)
    // -----------------------------------------------------------------------
    const numEndorsements = randInt(rng, 1, 2)
    const endorseTypes: Array<'add_coverage' | 'remove_coverage' | 'add_driver' | 'add_vehicle' | 'modify'> = [
      'add_coverage', 'remove_coverage', 'add_driver', 'add_vehicle', 'modify',
    ]
    const endorseDescs: Record<string, string> = {
      add_coverage: 'Request to add roadside assistance coverage',
      remove_coverage: 'Request to remove rental car reimbursement',
      add_driver: 'Add spouse as named driver on policy',
      add_vehicle: 'Add 2024 Honda Civic to auto policy',
      modify: 'Update coverage limits to match new property value',
    }
    for (let i = 0; i < numEndorsements; i++) {
      const pol = pick(rng, createdPolicies)
      const eType = pick(rng, endorseTypes)
      const eStatus: 'pending' | 'approved' = i === 0 ? 'pending' : 'approved'
      const effectiveDate = offsetDate(now, randInt(rng, 7, 30))
      const createdAt = offsetDate(now, -randInt(rng, 1, 30))

      await db.insert(endorsements).values({
        id: genId(),
        policyId: pol.id,
        requestedBy: userId,
        type: eType,
        description: endorseDescs[eType],
        status: eStatus,
        effectiveDate: dateOnly(effectiveDate),
        createdAt,
        resolvedAt: eStatus === 'approved' ? offsetDate(new Date(createdAt), randInt(rng, 1, 5)) : null,
        resolvedBy: eStatus === 'approved' ? 'agent-system' : null,
      })
    }

    // -----------------------------------------------------------------------
    // 4. Claims (1-3 on active policies)
    // -----------------------------------------------------------------------
    const activePolicies = createdPolicies.filter(p => p.status === 'active')
    const numClaims = Math.min(activePolicies.length, randInt(rng, 1, 3))
    const claimPolicies = shuffle(rng, activePolicies).slice(0, numClaims)
    const claimStatuses: Array<'reported' | 'review' | 'estimation' | 'approved'> = ['reported', 'review', 'estimation', 'approved']
    const createdClaims: { id: string; policyId: string; claimNumber: string; status: string }[] = []

    for (let ci = 0; ci < claimPolicies.length; ci++) {
      const pol = claimPolicies[ci]
      const claimTypePool = CLAIM_TYPES_FOR_POLICY[pol.type] ?? ['Property Damage']
      const claimType = pick(rng, claimTypePool)
      const descPool = CLAIM_DESCRIPTIONS[claimType] ?? ['Claim filed for damages.']
      const description = pick(rng, descPool)
      const status = claimStatuses[Math.min(ci, claimStatuses.length - 1)]

      const daysAgoFiled = randInt(rng, 5, 60)
      const filedDate = offsetDate(now, -daysAgoFiled)
      const incidentDate = offsetDate(now, -daysAgoFiled - randInt(rng, 0, 3))
      const amountClaimed = randInt(rng, 50000, 1500000) // $500 - $15,000
      const amountApproved = status === 'approved' ? Math.round(amountClaimed * (0.7 + rng() * 0.3)) : null
      const estimatedResolution = offsetDate(now, randInt(rng, 7, 45))

      const claimId = genId()
      const claimNumber = genClaimNumber()

      await db.insert(claims).values({
        id: claimId,
        userId,
        policyId: pol.id,
        claimNumber,
        type: claimType,
        description,
        incidentDate: dateOnly(incidentDate),
        incidentLocation: pick(rng, INCIDENT_LOCATIONS),
        filedDate: dateOnly(filedDate),
        amountClaimed,
        amountApproved,
        status,
        estimatedResolution: dateOnly(estimatedResolution),
        adjusterName: pick(rng, ADJUSTER_NAMES),
        repairShop: pol.type === 'auto' || pol.type === 'bike' ? pick(rng, REPAIR_SHOPS) : null,
        rentalCoverage: pol.type === 'auto' ? (rng() > 0.5 ? 'Enterprise Rent-A-Car' : 'Hertz') : null,
        settlementMethod: status === 'approved' ? pick(rng, ['Direct Deposit', 'Check', 'Repair Shop Payment']) : null,
        createdAt: filedDate,
        updatedAt: offsetDate(now, -randInt(rng, 0, 3)),
      })

      createdClaims.push({ id: claimId, policyId: pol.id, claimNumber, status })

      // Claim Steps (5 timeline steps)
      const stepLabels = ['Claim Filed', 'Under Review', 'Damage Assessment', 'Approval Decision', 'Settlement/Payment']
      const statusIndex = claimStatuses.indexOf(status as any)
      // Map claim status to how many steps are done: reported=1, review=2, estimation=3, approved=5
      const completedSteps = status === 'approved' ? 5 : statusIndex + 1

      for (let si = 0; si < stepLabels.length; si++) {
        let stepStatus: 'completed' | 'active' | 'pending' = 'pending'
        let completedAt: string | null = null
        if (si < completedSteps) {
          stepStatus = 'completed'
          completedAt = offsetDate(new Date(filedDate), si * randInt(rng, 1, 4))
        } else if (si === completedSteps) {
          stepStatus = 'active'
        }

        await db.insert(claimSteps).values({
          id: genId(),
          claimId,
          label: stepLabels[si],
          status: stepStatus,
          completedAt,
          sortOrder: si,
        })
      }

      // Claim Documents (1-2 per claim)
      const claimDocTypes: Array<'photo' | 'police_report' | 'estimate'> = ['photo']
      if (rng() > 0.4) claimDocTypes.push(pick(rng, ['police_report', 'estimate']))
      for (const cdt of claimDocTypes) {
        const ext = cdt === 'photo' ? 'jpg' : 'pdf'
        const filename = `${claimType.toLowerCase().replace(/\s+/g, '_')}_${cdt}_${claimNumber}.${ext}`
        await db.insert(claimDocuments).values({
          id: genId(),
          claimId,
          type: cdt,
          filename,
          fileType: ext === 'jpg' ? 'image/jpeg' : 'application/pdf',
          fileSize: randInt(rng, 100000, 2000000),
          storagePath: `/documents/claims/${claimId}/${filename}`,
          uploadedAt: offsetDate(new Date(filedDate), randInt(rng, 0, 2)),
        })
      }

      // Claim Notes (1 per claim)
      await db.insert(claimNotes).values({
        id: genId(),
        claimId,
        authorType: 'adjuster',
        authorId: 'system',
        content: `Initial review of ${claimType.toLowerCase()} claim. ${description.split('.')[0]}.`,
        createdAt: offsetDate(new Date(filedDate), randInt(rng, 1, 3)),
      })
    }

    // -----------------------------------------------------------------------
    // 5. Payment Methods (2-3)
    // -----------------------------------------------------------------------
    const bankNames = ['Chase', 'Wells Fargo', 'Bank of America', 'Citi', 'US Bank', 'Capital One']
    const numPaymentMethods = randInt(rng, 2, 3)
    const createdPaymentMethods: string[] = []

    const methodConfigs: { type: 'credit' | 'debit' | 'ach'; nickname: string }[] = [
      { type: 'credit', nickname: 'Primary Credit Card' },
      { type: 'debit', nickname: 'Debit Card' },
      { type: 'ach', nickname: 'Bank Account (ACH)' },
    ]

    for (let mi = 0; mi < numPaymentMethods; mi++) {
      const mc = methodConfigs[mi]
      const pmId = genId()
      const bankName = pick(rng, bankNames)
      const lastFour = String(randInt(rng, 1000, 9999))

      await db.insert(paymentMethods).values({
        id: pmId,
        userId,
        type: mc.type,
        bankName,
        lastFourDigits: lastFour,
        expiryMonth: mc.type !== 'ach' ? randInt(rng, 1, 12) : null,
        expiryYear: mc.type !== 'ach' ? randInt(rng, 2027, 2030) : null,
        isDefault: mi === 0,
        autoPayEnabled: mi === 0,
        nickname: mc.nickname,
        createdAt: offsetDate(now, -randInt(rng, 180, 365)),
      })

      createdPaymentMethods.push(pmId)
    }

    // -----------------------------------------------------------------------
    // 6. Payments (6-12 per active policy)
    // -----------------------------------------------------------------------
    const defaultPmId = createdPaymentMethods[0]

    for (const pol of activePolicies) {
      const monthlyPremium = Math.round(pol.premium / 12)
      const numPayments = randInt(rng, 6, 12)

      for (let pi = 0; pi < numPayments; pi++) {
        const monthsAgo = numPayments - 1 - pi // most recent first
        const dueDate = offsetDate(now, -(monthsAgo * 30))

        let pStatus: 'paid' | 'pending' | 'overdue' = 'paid'
        let paidDate: string | null = dateOnly(offsetDate(new Date(dueDate), -randInt(rng, 0, 3)))

        // Last 1-2 are upcoming (pending) or overdue
        if (pi >= numPayments - 1) {
          pStatus = 'pending'
          paidDate = null
        } else if (pi >= numPayments - 2 && rng() > 0.6) {
          pStatus = 'overdue'
          paidDate = null
        }

        const txRef = pStatus === 'paid'
          ? `TXN-${Date.now().toString(36).toUpperCase()}-${randInt(rng, 10000, 99999)}`
          : null

        await db.insert(payments).values({
          id: genId(),
          userId,
          policyId: pol.id,
          amount: monthlyPremium,
          dueDate: dateOnly(dueDate),
          paidDate,
          type: 'monthly',
          status: pStatus,
          paymentMethodId: defaultPmId,
          transactionRef: txRef,
          createdAt: offsetDate(new Date(dueDate), -5),
        })
      }
    }

    // -----------------------------------------------------------------------
    // 7. Invoices (3-5)
    // -----------------------------------------------------------------------
    const numInvoices = randInt(rng, 3, 5)
    for (let ii = 0; ii < numInvoices; ii++) {
      const pol = pick(rng, activePolicies.length > 0 ? activePolicies : createdPolicies)
      const monthlyPremium = Math.round(pol.premium / 12)
      const tax = Math.round(monthlyPremium * 0.07)
      const total = monthlyPremium + tax

      let invStatus: 'paid' | 'sent' | 'overdue' = 'paid'
      let paidDate: string | null = null
      const daysAgoCreated = (numInvoices - ii) * 30
      const dueDate = offsetDate(now, -daysAgoCreated + 30)

      if (ii < 2) {
        invStatus = 'paid'
        paidDate = dateOnly(offsetDate(new Date(dueDate), -randInt(rng, 1, 5)))
      } else if (ii === numInvoices - 1) {
        invStatus = 'sent'
      } else {
        invStatus = rng() > 0.5 ? 'paid' : 'sent'
        if (invStatus === 'paid') {
          paidDate = dateOnly(offsetDate(new Date(dueDate), -randInt(rng, 1, 5)))
        }
      }

      const items = JSON.stringify([
        { description: `${POLICY_TYPES[pol.type]?.displayName ?? pol.type} - Monthly Premium`, amount: monthlyPremium },
        { description: 'Taxes & Fees', amount: tax },
      ])

      await db.insert(invoices).values({
        id: genId(),
        userId,
        policyId: pol.id,
        invoiceNumber: genInvoiceNumber(),
        amount: monthlyPremium,
        tax,
        total,
        dueDate: dateOnly(dueDate),
        paidDate,
        status: invStatus,
        items,
        createdAt: offsetDate(now, -daysAgoCreated),
      })
    }

    // -----------------------------------------------------------------------
    // 8. Activities (8-12 entries)
    // -----------------------------------------------------------------------
    const numActivities = randInt(rng, 8, 12)
    const activityTemplates: { title: string; desc: string; color: 'purple' | 'blue' | 'green' | 'red' | 'yellow'; entityType: string }[] = [
      { title: 'Policy renewed', desc: 'Auto insurance policy has been renewed for another year', color: 'green', entityType: 'policy' },
      { title: 'Payment processed', desc: 'Monthly premium payment has been processed successfully', color: 'blue', entityType: 'payment' },
      { title: 'Claim filed', desc: 'New insurance claim has been submitted for review', color: 'red', entityType: 'claim' },
      { title: 'Document uploaded', desc: 'New document has been uploaded to your account', color: 'purple', entityType: 'document' },
      { title: 'Profile updated', desc: 'Account profile information has been updated', color: 'blue', entityType: 'profile' },
      { title: 'Coverage modified', desc: 'Policy coverage has been adjusted per your request', color: 'yellow', entityType: 'policy' },
      { title: 'Payment method added', desc: 'New payment method has been added to your account', color: 'blue', entityType: 'payment' },
      { title: 'Auto-pay enabled', desc: 'Automatic payments have been enabled for your policy', color: 'green', entityType: 'payment' },
      { title: 'Claim status updated', desc: 'Your claim has progressed to the next review stage', color: 'yellow', entityType: 'claim' },
      { title: 'Renewal reminder sent', desc: 'Upcoming policy renewal reminder has been sent', color: 'purple', entityType: 'policy' },
      { title: 'Account created', desc: `Welcome ${userName}! Your InsureOne account has been created`, color: 'green', entityType: 'profile' },
      { title: 'Endorsement requested', desc: 'Policy endorsement request has been submitted', color: 'yellow', entityType: 'policy' },
    ]

    for (let ai = 0; ai < numActivities; ai++) {
      const tmpl = activityTemplates[ai % activityTemplates.length]
      const daysAgo = ai === numActivities - 1 ? 0 : randInt(rng, ai * 5, ai * 10 + 15)

      // Link to a relevant entity if possible
      let entityId: string | null = null
      if (tmpl.entityType === 'policy' && createdPolicies.length > 0) {
        entityId = pick(rng, createdPolicies).id
      } else if (tmpl.entityType === 'claim' && createdClaims.length > 0) {
        entityId = pick(rng, createdClaims).id
      }

      await db.insert(activities).values({
        id: genId(),
        userId,
        entityType: tmpl.entityType,
        entityId,
        title: tmpl.title,
        description: tmpl.desc,
        color: tmpl.color,
        createdAt: offsetDate(now, -daysAgo),
      })
    }

    // -----------------------------------------------------------------------
    // 9. Notifications (5-8)
    // -----------------------------------------------------------------------
    const numNotifications = randInt(rng, 5, 8)
    const notifTemplates: { title: string; message: string; type: 'info' | 'success' | 'warning' | 'error'; category: 'policy' | 'billing' | 'claim' | 'system' }[] = [
      { title: 'Welcome to InsureOne', message: `Hi ${userName}, welcome to InsureOne! Explore your dashboard to manage your insurance portfolio.`, type: 'success', category: 'system' },
      { title: 'Payment confirmed', message: 'Your monthly premium payment has been processed successfully.', type: 'success', category: 'billing' },
      { title: 'Renewal reminder', message: 'Your auto insurance policy is up for renewal in 30 days. Review your coverage to ensure it still meets your needs.', type: 'warning', category: 'policy' },
      { title: 'Claim update', message: 'Your recent claim has moved to the assessment phase. An adjuster will contact you shortly.', type: 'info', category: 'claim' },
      { title: 'New document available', message: 'Your updated declaration page is now available for download in the Documents section.', type: 'info', category: 'policy' },
      { title: 'Payment due soon', message: 'Your next premium payment is due in 5 days. Ensure your payment method is up to date.', type: 'warning', category: 'billing' },
      { title: 'Coverage review recommended', message: 'It has been 6 months since your last coverage review. Schedule a review with your agent.', type: 'info', category: 'policy' },
      { title: 'Claim approved', message: 'Your insurance claim has been approved. Settlement details have been sent to your email.', type: 'success', category: 'claim' },
    ]

    for (let ni = 0; ni < numNotifications; ni++) {
      const tmpl = notifTemplates[ni % notifTemplates.length]
      const daysAgo = randInt(rng, ni * 2, ni * 7 + 5)
      const isRead = ni < Math.floor(numNotifications * 0.6) // ~60% read

      // Build an actionUrl based on category
      let actionUrl: string | null = null
      if (tmpl.category === 'policy' && createdPolicies.length > 0) {
        actionUrl = `/policies/${pick(rng, createdPolicies).id}`
      } else if (tmpl.category === 'claim' && createdClaims.length > 0) {
        actionUrl = `/claims/${pick(rng, createdClaims).id}`
      } else if (tmpl.category === 'billing') {
        actionUrl = '/billing'
      }

      await db.insert(notifications).values({
        id: genId(),
        userId,
        title: tmpl.title,
        message: tmpl.message,
        type: tmpl.type,
        category: tmpl.category,
        read: isRead,
        actionUrl,
        createdAt: offsetDate(now, -daysAgo),
      })
    }

    // -----------------------------------------------------------------------
    // 10. Quotes (3 per user – ready, converted, expired)
    // -----------------------------------------------------------------------
    const quoteTypes = shuffle(rng, ['auto', 'home', 'health', 'life', 'travel', 'bike', 'workers_comp']).slice(0, 3)
    const quoteStatuses: Array<'ready' | 'converted' | 'expired'> = ['ready', 'converted', 'expired']

    const quotePricing: Record<string, { Basic: number; Standard: number; Premium: number }> = {
      auto:         { Basic:  80_000, Standard: 120_000, Premium: 180_000 },
      home:         { Basic: 120_000, Standard: 200_000, Premium: 320_000 },
      health:       { Basic: 360_000, Standard: 600_000, Premium: 960_000 },
      life:         { Basic:  60_000, Standard: 120_000, Premium: 240_000 },
      travel:       { Basic:  20_000, Standard:  40_000, Premium:  80_000 },
      bike:         { Basic:  30_000, Standard:  50_000, Premium:  90_000 },
      workers_comp: { Basic: 240_000, Standard: 480_000, Premium: 840_000 },
    }
    const quoteDeductibles: Record<string, number> = { Basic: 100_000, Standard: 50_000, Premium: 25_000 }
    const quoteCoverageLimits: Record<string, number> = { Basic: 5_000_000, Standard: 15_000_000, Premium: 50_000_000 }
    const quoteFeatures: Record<string, string[]> = {
      Basic: ['Liability coverage', 'Basic collision protection', '24/7 claims hotline'],
      Standard: ['Everything in Basic', 'Comprehensive coverage', 'Roadside assistance', 'Rental car reimbursement'],
      Premium: ['Everything in Standard', 'Zero deductible option', 'New-for-old replacement', 'Personal injury protection', 'Dedicated claims agent'],
    }

    for (let qi = 0; qi < 3; qi++) {
      const qType = quoteTypes[qi] as string
      const qStatus = quoteStatuses[qi]
      const daysAgo = randInt(rng, qi * 5 + 1, qi * 10 + 15)
      const createdAt = offsetDate(now, -daysAgo)
      const expiresAt = offsetDate(new Date(createdAt), 30)

      const quoteId = genId()
      const profileName = userName
      const profileAge = randInt(rng, 25, 60)
      const profileZip = String(randInt(rng, 10000, 99999))
      const profileCoverage = randInt(rng, 50000, 500000)

      await db.insert(quotes).values({
        id: quoteId,
        userId,
        type: qType as any,
        status: qStatus,
        profileData: JSON.stringify({
          fullName: profileName,
          age: profileAge,
          zipCode: profileZip,
          coverageAmount: profileCoverage,
        }),
        createdAt,
        expiresAt,
      })

      // Generate 3 plans for each quote
      const pricing = quotePricing[qType]!
      const planNames = ['Basic', 'Standard', 'Premium'] as const
      for (const pName of planNames) {
        await db.insert(quotePlans).values({
          id: genId(),
          quoteId,
          planName: pName,
          premium: pricing[pName],
          premiumFrequency: 'yearly',
          deductible: quoteDeductibles[pName],
          coverageLimit: quoteCoverageLimits[pName],
          features: JSON.stringify(quoteFeatures[pName]),
          recommended: pName === 'Standard',
        })
      }
    }

    logger.info(`Mock data generated for user ${userId} (${userName}): ${createdPolicies.length} policies, ${createdClaims.length} claims, 3 quotes`)
  } catch (error) {
    logger.error(`Failed to generate mock data for user ${userId}: ${error}`)
  }
}
