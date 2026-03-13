import { randomUUID } from 'crypto'

export const genId = () => randomUUID()

let policySeq = 1000
let claimSeq = 1000
let invoiceSeq = 1000

export function genPolicyNumber(): string {
  return `POL-${new Date().getFullYear()}-${++policySeq}`
}

export function genClaimNumber(): string {
  return `CLM-${new Date().getFullYear()}-${++claimSeq}`
}

export function genInvoiceNumber(): string {
  return `INV-${new Date().getFullYear()}-${++invoiceSeq}`
}
