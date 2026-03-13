import PDFDocument from 'pdfkit';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  ShadingType,
  TableLayoutType,
} from 'docx';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { logger } from '../../utils/logger.js';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface GeneratedFile {
  filename: string;
  url: string;
  size: number;
  type: 'pdf' | 'docx';
}

interface UserData {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
}

interface PolicyData {
  id: string;
  userId: string;
  type: string;
  displayName: string;
  policyNumber: string;
  status: string;
  premium: number;
  premiumFrequency: string;
  deductible: number;
  coverageLimit: number;
  validFrom: string;
  validUntil: string;
  autoRenew?: boolean;
  icon?: string | null;
}

interface CoverageData {
  id: string;
  policyId: string;
  name: string;
  description: string;
  limitAmount: number;
  deductibleAmount: number;
  isIncluded: boolean;
}

interface ClaimData {
  id: string;
  userId: string;
  policyId: string;
  claimNumber: string;
  type: string;
  description: string;
  incidentDate: string;
  incidentLocation: string;
  filedDate: string;
  amountClaimed: number;
  amountApproved: number | null;
  status: string;
  estimatedResolution?: string | null;
  adjusterName?: string | null;
  repairShop?: string | null;
}

interface ClaimStepData {
  id: string;
  claimId: string;
  label: string;
  status: string;
  completedAt: string | null;
  sortOrder: number;
}

interface ClaimDocumentData {
  id: string;
  claimId: string;
  type: string;
  filename: string;
  fileType: string;
  fileSize: number;
  storagePath: string;
}

interface ClaimNoteData {
  id: string;
  claimId: string;
  authorType: string;
  authorId: string;
  content: string;
  createdAt: string;
}

interface PaymentData {
  id: string;
  userId: string;
  policyId: string;
  invoiceId?: string | null;
  amount: number;
  dueDate: string;
  paidDate?: string | null;
  type: string;
  status: string;
  transactionRef?: string | null;
}

interface InvoiceData {
  id: string;
  userId: string;
  policyId: string;
  invoiceNumber: string;
  amount: number;
  tax: number;
  total: number;
  dueDate: string;
  paidDate?: string | null;
  status: string;
  items: string | InvoiceLineItem[];
}

interface InvoiceLineItem {
  description: string;
  quantity?: number;
  unitPrice?: number;
  amount: number;
}

interface QuoteData {
  id: string;
  userId: string;
  type: string;
  status: string;
  profileData: unknown;
}

interface QuotePlanData {
  id: string;
  quoteId: string;
  planName: string;
  premium: number;
  premiumFrequency: string;
  deductible: number;
  coverageLimit: number;
  features: string | string[];
  recommended: boolean;
}

interface EndorsementData {
  id: string;
  policyId: string;
  requestedBy: string;
  type: string;
  description: string;
  status: string;
  effectiveDate?: string | null;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const BRAND_COLOR = '#7c3aed';
const COMPANY_NAME = 'InsureOne';
const GENERATED_DIR = path.resolve('uploads/generated');
const BASE_URL = '/uploads/generated';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function formatCents(cents: number): string {
  const dollars = Math.abs(cents) / 100;
  const formatted = dollars.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return cents < 0 ? `-$${formatted}` : `$${formatted}`;
}

export async function ensureUploadDir(): Promise<void> {
  await fs.promises.mkdir(GENERATED_DIR, { recursive: true });
}

function generateFilePath(docType: string, ext: 'pdf' | 'docx'): string {
  const uuid = crypto.randomUUID();
  return path.join(GENERATED_DIR, `${uuid}-${docType}.${ext}`);
}

function filenameFromPath(filePath: string): string {
  return path.basename(filePath);
}

function urlFromFilename(filename: string): string {
  return `${BASE_URL}/${filename}`;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

function formatShortDate(dateStr: string): string {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

function titleCase(str: string): string {
  return str
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function userFullAddress(user: UserData): string {
  const parts: string[] = [];
  if (user.address) parts.push(user.address);
  const cityStateZip = [user.city, user.state].filter(Boolean).join(', ');
  if (cityStateZip) parts.push(cityStateZip + (user.zip ? ` ${user.zip}` : ''));
  else if (user.zip) parts.push(user.zip);
  return parts.join('\n');
}

function parseInvoiceItems(items: string | InvoiceLineItem[]): InvoiceLineItem[] {
  if (Array.isArray(items)) return items;
  try {
    return JSON.parse(items) as InvoiceLineItem[];
  } catch {
    return [];
  }
}

function parseFeatures(features: string | string[]): string[] {
  if (Array.isArray(features)) return features;
  try {
    return JSON.parse(features) as string[];
  } catch {
    return [];
  }
}

/**
 * Write a PDFDocument stream to file and return its size.
 */
function writePdfToFile(doc: InstanceType<typeof PDFDocument>, filePath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);
    doc.end();
    stream.on('finish', () => {
      fs.stat(filePath, (err, stats) => {
        if (err) return reject(err);
        resolve(stats.size);
      });
    });
    stream.on('error', reject);
  });
}

// ---------------------------------------------------------------------------
// Shared PDF helpers
// ---------------------------------------------------------------------------

function addPdfHeader(doc: InstanceType<typeof PDFDocument>, title: string): void {
  // Purple header bar
  doc
    .rect(0, 0, doc.page.width, 60)
    .fill(BRAND_COLOR);

  doc
    .fontSize(20)
    .fillColor('#ffffff')
    .font('Helvetica-Bold')
    .text(COMPANY_NAME, 40, 18, { continued: false });

  doc
    .fontSize(10)
    .fillColor('#ffffff')
    .font('Helvetica')
    .text('Insurance Services', 40, 42);

  // Title below header
  doc
    .moveDown(2)
    .fontSize(16)
    .fillColor(BRAND_COLOR)
    .font('Helvetica-Bold')
    .text(title, { align: 'center' });

  doc.moveDown(0.5);
  doc.fillColor('#333333').font('Helvetica').fontSize(10);
}

function addPdfFooter(doc: InstanceType<typeof PDFDocument>, text?: string): void {
  const footerText = text || 'This document is for informational purposes only. Please contact InsureOne for official records.';
  const bottom = doc.page.height - 50;

  doc
    .moveTo(40, bottom)
    .lineTo(doc.page.width - 40, bottom)
    .strokeColor('#cccccc')
    .lineWidth(0.5)
    .stroke();

  doc
    .fontSize(7)
    .fillColor('#999999')
    .font('Helvetica')
    .text(footerText, 40, bottom + 8, {
      width: doc.page.width - 80,
      align: 'center',
    });

  doc
    .text(`Generated on ${formatDate(new Date().toISOString())} | ${COMPANY_NAME}`, 40, bottom + 20, {
      width: doc.page.width - 80,
      align: 'center',
    });
}

function addSectionTitle(doc: InstanceType<typeof PDFDocument>, title: string): void {
  doc
    .moveDown(0.8)
    .fontSize(12)
    .fillColor(BRAND_COLOR)
    .font('Helvetica-Bold')
    .text(title);

  doc
    .moveTo(doc.x, doc.y + 2)
    .lineTo(doc.x + 200, doc.y + 2)
    .strokeColor(BRAND_COLOR)
    .lineWidth(1)
    .stroke();

  doc.moveDown(0.5).fillColor('#333333').font('Helvetica').fontSize(10);
}

function addKeyValue(doc: InstanceType<typeof PDFDocument>, key: string, value: string): void {
  doc
    .font('Helvetica-Bold')
    .text(`${key}: `, { continued: true })
    .font('Helvetica')
    .text(value);
}

// ---------------------------------------------------------------------------
// PDF Generators
// ---------------------------------------------------------------------------

export async function generatePolicyDeclaration(data: {
  policy: PolicyData;
  coverages: CoverageData[];
  user: UserData;
}): Promise<GeneratedFile> {
  await ensureUploadDir();
  const filePath = generateFilePath('policy-declaration', 'pdf');
  const { policy, coverages, user } = data;

  const doc = new PDFDocument({ size: 'LETTER', margins: { top: 40, bottom: 60, left: 40, right: 40 } });

  addPdfHeader(doc, 'POLICY DECLARATION');

  // Policyholder info box
  const boxTop = doc.y + 5;
  const boxWidth = doc.page.width - 80;
  doc
    .roundedRect(40, boxTop, boxWidth, 80, 4)
    .fillAndStroke('#f9fafb', '#e5e7eb');

  doc.fillColor('#333333').fontSize(10);
  const col1X = 50;
  const col2X = 310;
  let infoY = boxTop + 10;

  doc.font('Helvetica-Bold').text('Policyholder Information', col1X, infoY);
  infoY += 16;

  doc.font('Helvetica-Bold').fontSize(9).text('Name:', col1X, infoY, { continued: false });
  doc.font('Helvetica').text(user.name, col1X + 80, infoY);

  doc.font('Helvetica-Bold').text('Email:', col2X, infoY, { continued: false });
  doc.font('Helvetica').text(user.email, col2X + 80, infoY);

  infoY += 14;
  doc.font('Helvetica-Bold').text('Address:', col1X, infoY, { continued: false });
  doc.font('Helvetica').text(userFullAddress(user) || 'N/A', col1X + 80, infoY);

  doc.font('Helvetica-Bold').text('Phone:', col2X, infoY, { continued: false });
  doc.font('Helvetica').text(user.phone || 'N/A', col2X + 80, infoY);

  doc.y = boxTop + 90;
  doc.x = 40;

  // Policy information
  addSectionTitle(doc, 'Policy Information');

  const policyPairs: [string, string][] = [
    ['Policy Number', policy.policyNumber],
    ['Policy Type', titleCase(policy.type)],
    ['Status', titleCase(policy.status)],
    ['Effective Date', formatDate(policy.validFrom)],
    ['Expiration Date', formatDate(policy.validUntil)],
    ['Premium', `${formatCents(policy.premium)} / ${policy.premiumFrequency}`],
    ['Deductible', formatCents(policy.deductible)],
    ['Coverage Limit', formatCents(policy.coverageLimit)],
    ['Auto-Renew', policy.autoRenew ? 'Yes' : 'No'],
  ];

  for (const [key, value] of policyPairs) {
    addKeyValue(doc, key, value);
  }

  // Coverage table
  addSectionTitle(doc, 'Coverage Details');

  if (coverages.length > 0) {
    const tableTop = doc.y + 5;
    const colWidths = [140, 180, 80, 80];
    const tableWidth = colWidths.reduce((a, b) => a + b, 0);
    const startX = 40;
    let rowY = tableTop;

    // Header row
    doc.rect(startX, rowY, tableWidth, 20).fill(BRAND_COLOR);
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(9);

    const headers = ['Coverage', 'Description', 'Limit', 'Deductible'];
    let cellX = startX;
    for (let i = 0; i < headers.length; i++) {
      doc.text(headers[i]!, cellX + 4, rowY + 5, { width: colWidths[i]! - 8 });
      cellX += colWidths[i]!;
    }
    rowY += 20;

    // Data rows
    doc.font('Helvetica').fontSize(8).fillColor('#333333');
    for (let r = 0; r < coverages.length; r++) {
      const cov = coverages[r]!;
      const bgColor = r % 2 === 0 ? '#ffffff' : '#f9fafb';
      doc.rect(startX, rowY, tableWidth, 18).fill(bgColor);
      doc.fillColor('#333333');

      cellX = startX;
      const rowData = [
        cov.name,
        cov.description.length > 40 ? cov.description.slice(0, 40) + '...' : cov.description,
        cov.isIncluded ? formatCents(cov.limitAmount) : 'Not Included',
        cov.isIncluded ? formatCents(cov.deductibleAmount) : '-',
      ];
      for (let i = 0; i < rowData.length; i++) {
        doc.text(rowData[i]!, cellX + 4, rowY + 5, { width: colWidths[i]! - 8 });
        cellX += colWidths[i]!;
      }
      rowY += 18;
    }

    // Table border
    doc.rect(startX, tableTop, tableWidth, rowY - tableTop).stroke('#e5e7eb');
    doc.y = rowY + 10;
  } else {
    doc.text('No coverage details available.');
  }

  addPdfFooter(doc, 'This document is for informational purposes only and does not constitute a contract of insurance.');

  const size = await writePdfToFile(doc, filePath);
  const filename = filenameFromPath(filePath);

  logger.info({ filename, size }, 'Generated policy declaration PDF');

  return { filename, url: urlFromFilename(filename), size, type: 'pdf' };
}

export async function generateInsuranceIdCard(data: {
  policy: PolicyData;
  user: UserData;
}): Promise<GeneratedFile> {
  await ensureUploadDir();
  const filePath = generateFilePath('id-card', 'pdf');
  const { policy, user } = data;

  // Credit card dimensions: 3.375 x 2.125 inches = 243 x 153 points
  const cardW = 340;
  const cardH = 215;
  const doc = new PDFDocument({
    size: [cardW + 40, cardH + 40],
    margins: { top: 20, bottom: 20, left: 20, right: 20 },
  });

  // Card background with rounded corners
  doc.roundedRect(20, 20, cardW, cardH, 8).fill('#ffffff');
  doc.roundedRect(20, 20, cardW, cardH, 8).stroke('#e5e7eb');

  // Purple header strip
  doc.save();
  doc.roundedRect(20, 20, cardW, 40, 8).clip();
  doc.rect(20, 20, cardW, 40).fill(BRAND_COLOR);
  doc.rect(20, 50, cardW, 10).fill(BRAND_COLOR); // cover bottom corners
  doc.restore();

  doc
    .fontSize(12)
    .fillColor('#ffffff')
    .font('Helvetica-Bold')
    .text(`${COMPANY_NAME} Insurance ID Card`, 30, 30, { width: cardW - 20, align: 'center' });

  // Card content
  let y = 70;
  const lx = 30;
  const vx = 140;

  doc.fontSize(8).fillColor('#666666').font('Helvetica');

  const fields: [string, string][] = [
    ['Policy Number', policy.policyNumber],
    ['Insured', user.name],
    ['Policy Type', titleCase(policy.type)],
    ['Effective', `${formatShortDate(policy.validFrom)} - ${formatShortDate(policy.validUntil)}`],
    ['Frequency', titleCase(policy.premiumFrequency)],
  ];

  for (const [label, value] of fields) {
    doc.font('Helvetica-Bold').fillColor('#666666').text(label, lx, y);
    doc.font('Helvetica').fillColor('#333333').text(value, vx, y);
    y += 16;
  }

  // Divider
  y += 4;
  doc.moveTo(lx, y).lineTo(lx + cardW - 20, y).strokeColor('#e5e7eb').lineWidth(0.5).stroke();
  y += 8;

  // Emergency line
  doc
    .font('Helvetica-Bold')
    .fontSize(8)
    .fillColor(BRAND_COLOR)
    .text('Emergency: 1-800-INSURE-1', lx, y, { width: cardW - 20, align: 'center' });

  addPdfFooter(doc);

  const size = await writePdfToFile(doc, filePath);
  const filename = filenameFromPath(filePath);

  logger.info({ filename, size }, 'Generated insurance ID card PDF');

  return { filename, url: urlFromFilename(filename), size, type: 'pdf' };
}

export async function generateClaimSummary(data: {
  claim: ClaimData;
  steps: ClaimStepData[];
  documents: ClaimDocumentData[];
  notes: ClaimNoteData[];
}): Promise<GeneratedFile> {
  await ensureUploadDir();
  const filePath = generateFilePath('claim-summary', 'pdf');
  const { claim, steps, documents, notes } = data;

  const doc = new PDFDocument({ size: 'LETTER', margins: { top: 40, bottom: 60, left: 40, right: 40 } });

  addPdfHeader(doc, 'CLAIM SUMMARY REPORT');

  // Claim header info
  doc.moveDown(0.5);
  doc.font('Helvetica-Bold').fontSize(11).fillColor('#333333');
  doc.text(`Claim #${claim.claimNumber}`, { continued: true });
  doc.font('Helvetica').text(`    Status: ${titleCase(claim.status)}`);

  // Incident details
  addSectionTitle(doc, 'Incident Details');

  const details: [string, string][] = [
    ['Claim Type', titleCase(claim.type)],
    ['Incident Date', formatDate(claim.incidentDate)],
    ['Incident Location', claim.incidentLocation],
    ['Filed Date', formatDate(claim.filedDate)],
    ['Amount Claimed', formatCents(claim.amountClaimed)],
    ['Amount Approved', claim.amountApproved != null ? formatCents(claim.amountApproved) : 'Pending'],
  ];

  if (claim.estimatedResolution) {
    details.push(['Estimated Resolution', formatDate(claim.estimatedResolution)]);
  }
  if (claim.adjusterName) {
    details.push(['Adjuster', claim.adjusterName]);
  }
  if (claim.repairShop) {
    details.push(['Repair Shop', claim.repairShop]);
  }

  for (const [key, value] of details) {
    addKeyValue(doc, key, value);
  }

  // Description
  doc.moveDown(0.3);
  doc.font('Helvetica-Bold').text('Description:');
  doc.font('Helvetica').text(claim.description, { width: doc.page.width - 80 });

  // Timeline
  if (steps.length > 0) {
    addSectionTitle(doc, 'Claim Timeline');

    const sortedSteps = [...steps].sort((a, b) => a.sortOrder - b.sortOrder);
    const tableTop = doc.y + 5;
    const colWidths = [40, 180, 100, 150];
    const tableWidth = colWidths.reduce((a, b) => a + b, 0);
    const startX = 40;
    let rowY = tableTop;

    // Header
    doc.rect(startX, rowY, tableWidth, 18).fill(BRAND_COLOR);
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(8);
    const headers = ['#', 'Step', 'Status', 'Completed'];
    let cellX = startX;
    for (let i = 0; i < headers.length; i++) {
      doc.text(headers[i]!, cellX + 4, rowY + 5, { width: colWidths[i]! - 8 });
      cellX += colWidths[i]!;
    }
    rowY += 18;

    doc.font('Helvetica').fontSize(8).fillColor('#333333');
    for (let r = 0; r < sortedSteps.length; r++) {
      const step = sortedSteps[r]!;
      const bgColor = r % 2 === 0 ? '#ffffff' : '#f9fafb';
      doc.rect(startX, rowY, tableWidth, 16).fill(bgColor);
      doc.fillColor('#333333');

      cellX = startX;
      const rowData = [
        String(step.sortOrder),
        step.label,
        titleCase(step.status),
        step.completedAt ? formatShortDate(step.completedAt) : '-',
      ];
      for (let i = 0; i < rowData.length; i++) {
        doc.text(rowData[i]!, cellX + 4, rowY + 4, { width: colWidths[i]! - 8 });
        cellX += colWidths[i]!;
      }
      rowY += 16;
    }
    doc.rect(startX, tableTop, tableWidth, rowY - tableTop).stroke('#e5e7eb');
    doc.y = rowY + 5;
  }

  // Documents
  if (documents.length > 0) {
    addSectionTitle(doc, 'Attached Documents');

    for (const docItem of documents) {
      doc.font('Helvetica').fontSize(9);
      doc.text(`  - ${docItem.filename} (${titleCase(docItem.type)}, ${(docItem.fileSize / 1024).toFixed(1)} KB)`);
    }
  }

  // Notes
  if (notes.length > 0) {
    addSectionTitle(doc, 'Claim Notes');

    const sortedNotes = [...notes].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );

    for (const note of sortedNotes) {
      doc.font('Helvetica-Bold').fontSize(8).fillColor('#666666');
      doc.text(`[${formatShortDate(note.createdAt)}] ${titleCase(note.authorType)}:`);
      doc.font('Helvetica').fontSize(9).fillColor('#333333');
      doc.text(note.content, { indent: 10 });
      doc.moveDown(0.3);
    }
  }

  addPdfFooter(doc);

  const size = await writePdfToFile(doc, filePath);
  const filename = filenameFromPath(filePath);

  logger.info({ filename, size }, 'Generated claim summary PDF');

  return { filename, url: urlFromFilename(filename), size, type: 'pdf' };
}

export async function generateBillingStatement(data: {
  payments: PaymentData[];
  upcomingPayments: PaymentData[];
  user: UserData;
}): Promise<GeneratedFile> {
  await ensureUploadDir();
  const filePath = generateFilePath('billing-statement', 'pdf');
  const { payments: paymentList, upcomingPayments, user } = data;

  const doc = new PDFDocument({ size: 'LETTER', margins: { top: 40, bottom: 60, left: 40, right: 40 } });

  addPdfHeader(doc, 'BILLING STATEMENT');

  // Statement date and addressee
  doc.moveDown(0.5);
  doc.font('Helvetica').fontSize(9).fillColor('#666666');
  doc.text(`Statement Date: ${formatDate(new Date().toISOString())}`, { align: 'right' });
  doc.moveDown(0.3);
  doc.font('Helvetica-Bold').fontSize(10).fillColor('#333333');
  doc.text(user.name);
  doc.font('Helvetica').fontSize(9);
  if (user.address) doc.text(user.address);
  const csz = [user.city, user.state].filter(Boolean).join(', ');
  if (csz || user.zip) doc.text(`${csz} ${user.zip || ''}`.trim());
  doc.text(user.email);

  // Payment history table
  if (paymentList.length > 0) {
    addSectionTitle(doc, 'Payment History');

    const tableTop = doc.y + 5;
    const colWidths = [90, 160, 90, 80, 100];
    const tableWidth = colWidths.reduce((a, b) => a + b, 0);
    const startX = 40;
    let rowY = tableTop;

    doc.rect(startX, rowY, tableWidth, 18).fill(BRAND_COLOR);
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(8);
    const headers = ['Date', 'Description', 'Amount', 'Status', 'Reference'];
    let cellX = startX;
    for (let i = 0; i < headers.length; i++) {
      doc.text(headers[i]!, cellX + 4, rowY + 5, { width: colWidths[i]! - 8 });
      cellX += colWidths[i]!;
    }
    rowY += 18;

    doc.font('Helvetica').fontSize(8).fillColor('#333333');
    const sorted = [...paymentList].sort(
      (a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime(),
    );

    for (let r = 0; r < sorted.length; r++) {
      const pmt = sorted[r]!;
      const bgColor = r % 2 === 0 ? '#ffffff' : '#f9fafb';
      doc.rect(startX, rowY, tableWidth, 16).fill(bgColor);
      doc.fillColor('#333333');

      cellX = startX;
      const rowData = [
        pmt.paidDate ? formatShortDate(pmt.paidDate) : formatShortDate(pmt.dueDate),
        `${titleCase(pmt.type)} Payment`,
        formatCents(pmt.amount),
        titleCase(pmt.status),
        pmt.transactionRef || '-',
      ];
      for (let i = 0; i < rowData.length; i++) {
        doc.text(rowData[i]!, cellX + 4, rowY + 4, { width: colWidths[i]! - 8 });
        cellX += colWidths[i]!;
      }
      rowY += 16;
    }
    doc.rect(startX, tableTop, tableWidth, rowY - tableTop).stroke('#e5e7eb');
    doc.y = rowY + 5;
  }

  // Upcoming payments
  if (upcomingPayments.length > 0) {
    addSectionTitle(doc, 'Upcoming Payments');

    for (const pmt of upcomingPayments) {
      doc.font('Helvetica').fontSize(9);
      doc.text(
        `  ${formatShortDate(pmt.dueDate)}  -  ${titleCase(pmt.type)} Payment  -  ${formatCents(pmt.amount)}  (${titleCase(pmt.status)})`,
      );
    }
  }

  // Account summary
  addSectionTitle(doc, 'Account Summary');

  const totalPaid = paymentList
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);
  const totalPending = paymentList
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);
  const totalOverdue = paymentList
    .filter((p) => p.status === 'overdue')
    .reduce((sum, p) => sum + p.amount, 0);
  const totalUpcoming = upcomingPayments.reduce((sum, p) => sum + p.amount, 0);

  addKeyValue(doc, 'Total Paid', formatCents(totalPaid));
  addKeyValue(doc, 'Pending', formatCents(totalPending));
  addKeyValue(doc, 'Overdue', formatCents(totalOverdue));
  addKeyValue(doc, 'Upcoming Due', formatCents(totalUpcoming));

  addPdfFooter(doc);

  const size = await writePdfToFile(doc, filePath);
  const filename = filenameFromPath(filePath);

  logger.info({ filename, size }, 'Generated billing statement PDF');

  return { filename, url: urlFromFilename(filename), size, type: 'pdf' };
}

export async function generateInvoicePdf(data: {
  invoice: InvoiceData;
  policy: PolicyData;
  user: UserData;
}): Promise<GeneratedFile> {
  await ensureUploadDir();
  const filePath = generateFilePath('invoice', 'pdf');
  const { invoice, policy, user } = data;

  const doc = new PDFDocument({ size: 'LETTER', margins: { top: 40, bottom: 60, left: 40, right: 40 } });

  // Purple header bar
  doc.rect(0, 0, doc.page.width, 60).fill(BRAND_COLOR);
  doc.fontSize(20).fillColor('#ffffff').font('Helvetica-Bold').text(COMPANY_NAME, 40, 18);
  doc.fontSize(10).fillColor('#ffffff').font('Helvetica').text('Insurance Services', 40, 42);

  // Invoice number and date - right aligned
  doc.fontSize(22).fillColor(BRAND_COLOR).font('Helvetica-Bold');
  doc.text('INVOICE', 40, 80, { align: 'right' });
  doc.fontSize(10).fillColor('#666666').font('Helvetica');
  doc.text(`Invoice #: ${invoice.invoiceNumber}`, { align: 'right' });
  doc.text(`Date: ${formatDate(invoice.dueDate)}`, { align: 'right' });
  doc.text(`Status: ${titleCase(invoice.status)}`, { align: 'right' });

  // Bill to
  doc.y = 80;
  doc.fontSize(10).fillColor('#999999').font('Helvetica-Bold').text('Bill To:', 40);
  doc.fontSize(10).fillColor('#333333').font('Helvetica');
  doc.text(user.name, 40);
  if (user.address) doc.text(user.address, 40);
  const cityLine = [user.city, user.state].filter(Boolean).join(', ');
  if (cityLine || user.zip) doc.text(`${cityLine} ${user.zip || ''}`.trim(), 40);
  doc.text(user.email, 40);

  doc.moveDown(0.5);
  doc.font('Helvetica').fontSize(9).fillColor('#666666');
  doc.text(`Policy: ${policy.policyNumber} (${titleCase(policy.type)})`);

  // Line items table
  doc.moveDown(1);
  const items = parseInvoiceItems(invoice.items);
  const tableTop = doc.y;
  const colWidths = [280, 60, 80, 100];
  const tableWidth = colWidths.reduce((a, b) => a + b, 0);
  const startX = 40;
  let rowY = tableTop;

  // Header
  doc.rect(startX, rowY, tableWidth, 20).fill(BRAND_COLOR);
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(9);
  const headers = ['Description', 'Qty', 'Unit Price', 'Amount'];
  let cellX = startX;
  for (let i = 0; i < headers.length; i++) {
    const align = i >= 1 ? 'right' : 'left';
    doc.text(headers[i]!, cellX + 4, rowY + 6, { width: colWidths[i]! - 8, align });
    cellX += colWidths[i]!;
  }
  rowY += 20;

  // Rows
  doc.font('Helvetica').fontSize(9).fillColor('#333333');
  for (let r = 0; r < items.length; r++) {
    const item = items[r]!;
    const bgColor = r % 2 === 0 ? '#ffffff' : '#f9fafb';
    doc.rect(startX, rowY, tableWidth, 18).fill(bgColor);
    doc.fillColor('#333333');

    cellX = startX;
    const qty = item.quantity != null ? String(item.quantity) : '1';
    const unitPrice = item.unitPrice != null ? formatCents(item.unitPrice) : formatCents(item.amount);
    const rowData = [item.description, qty, unitPrice, formatCents(item.amount)];
    for (let i = 0; i < rowData.length; i++) {
      const align = i >= 1 ? 'right' : 'left';
      doc.text(rowData[i]!, cellX + 4, rowY + 4, { width: colWidths[i]! - 8, align });
      cellX += colWidths[i]!;
    }
    rowY += 18;
  }
  doc.rect(startX, tableTop, tableWidth, rowY - tableTop).stroke('#e5e7eb');

  // Totals
  rowY += 10;
  const totalsX = startX + colWidths[0]! + colWidths[1]!;
  const totalsW = colWidths[2]! + colWidths[3]!;

  const totals: [string, string][] = [
    ['Subtotal', formatCents(invoice.amount)],
    ['Tax', formatCents(invoice.tax)],
  ];

  doc.font('Helvetica').fontSize(9);
  for (const [label, value] of totals) {
    doc.fillColor('#666666').text(label, totalsX, rowY, { width: colWidths[2]! - 8, align: 'right' });
    doc.fillColor('#333333').text(value, totalsX + colWidths[2]!, rowY, { width: colWidths[3]! - 8, align: 'right' });
    rowY += 16;
  }

  // Total line
  doc.moveTo(totalsX, rowY).lineTo(totalsX + totalsW, rowY).strokeColor(BRAND_COLOR).lineWidth(1).stroke();
  rowY += 4;
  doc.font('Helvetica-Bold').fontSize(11).fillColor(BRAND_COLOR);
  doc.text('Total', totalsX, rowY, { width: colWidths[2]! - 8, align: 'right' });
  doc.text(formatCents(invoice.total), totalsX + colWidths[2]!, rowY, { width: colWidths[3]! - 8, align: 'right' });

  // Payment terms
  doc.y = rowY + 40;
  doc.x = 40;
  doc.font('Helvetica-Bold').fontSize(9).fillColor('#333333').text('Payment Terms');
  doc.font('Helvetica').fontSize(8).fillColor('#666666');
  doc.text(`Due Date: ${formatDate(invoice.dueDate)}`);
  doc.text('Payment is due upon receipt unless otherwise stated.');
  doc.text('Please include your invoice number with your payment.');

  addPdfFooter(doc);

  const size = await writePdfToFile(doc, filePath);
  const filename = filenameFromPath(filePath);

  logger.info({ filename, size }, 'Generated invoice PDF');

  return { filename, url: urlFromFilename(filename), size, type: 'pdf' };
}

export async function generateQuoteComparison(data: {
  quote: QuoteData;
  plans: QuotePlanData[];
}): Promise<GeneratedFile> {
  await ensureUploadDir();
  const filePath = generateFilePath('quote-comparison', 'pdf');
  const { quote, plans } = data;

  const doc = new PDFDocument({ size: 'LETTER', layout: 'landscape', margins: { top: 40, bottom: 60, left: 40, right: 40 } });

  addPdfHeader(doc, 'QUOTE COMPARISON');

  doc.moveDown(0.3);
  doc.font('Helvetica').fontSize(10).fillColor('#666666');
  doc.text(`Insurance Type: ${titleCase(quote.type)}    |    Quote Status: ${titleCase(quote.status)}    |    Generated: ${formatDate(new Date().toISOString())}`, { align: 'center' });

  if (plans.length === 0) {
    doc.moveDown(2);
    doc.fontSize(12).fillColor('#333333').text('No plans available for this quote.', { align: 'center' });
    addPdfFooter(doc);
    const size = await writePdfToFile(doc, filePath);
    const filename = filenameFromPath(filePath);
    return { filename, url: urlFromFilename(filename), size, type: 'pdf' };
  }

  // Comparison table
  doc.moveDown(1);
  const labelColW = 150;
  const planColW = Math.min(160, (doc.page.width - 80 - labelColW) / plans.length);
  const tableWidth = labelColW + planColW * plans.length;
  const startX = 40;
  let rowY = doc.y;

  // Plan name header row
  doc.rect(startX, rowY, tableWidth, 24).fill(BRAND_COLOR);
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(9);
  doc.text('', startX + 4, rowY + 7, { width: labelColW - 8 });

  for (let i = 0; i < plans.length; i++) {
    const plan = plans[i]!;
    const cx = startX + labelColW + planColW * i;
    let label = plan.planName;
    if (plan.recommended) label += '  *';
    doc.text(label, cx + 4, rowY + 7, { width: planColW - 8, align: 'center' });
  }
  rowY += 24;

  // Recommended badge row
  const hasRecommended = plans.some((p) => p.recommended);
  if (hasRecommended) {
    doc.rect(startX, rowY, tableWidth, 16).fill('#f9fafb');
    doc.fillColor(BRAND_COLOR).font('Helvetica-Bold').fontSize(7);
    for (let i = 0; i < plans.length; i++) {
      if (plans[i]!.recommended) {
        const cx = startX + labelColW + planColW * i;
        doc.text('RECOMMENDED', cx + 4, rowY + 4, { width: planColW - 8, align: 'center' });
      }
    }
    rowY += 16;
  }

  // Data rows
  const rows: { label: string; values: string[] }[] = [
    {
      label: 'Monthly Premium',
      values: plans.map((p) => `${formatCents(p.premium)}/${p.premiumFrequency}`),
    },
    {
      label: 'Deductible',
      values: plans.map((p) => formatCents(p.deductible)),
    },
    {
      label: 'Coverage Limit',
      values: plans.map((p) => formatCents(p.coverageLimit)),
    },
  ];

  doc.font('Helvetica').fontSize(9);
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r]!;
    const bgColor = r % 2 === 0 ? '#ffffff' : '#f9fafb';
    doc.rect(startX, rowY, tableWidth, 18).fill(bgColor);
    doc.fillColor('#333333').font('Helvetica-Bold');
    doc.text(row.label, startX + 4, rowY + 5, { width: labelColW - 8 });
    doc.font('Helvetica');
    for (let i = 0; i < row.values.length; i++) {
      const cx = startX + labelColW + planColW * i;
      doc.text(row.values[i]!, cx + 4, rowY + 5, { width: planColW - 8, align: 'center' });
    }
    rowY += 18;
  }

  // Features checklist
  // Gather all unique features across plans
  const allFeatures = new Set<string>();
  const planFeatures = plans.map((p) => {
    const f = parseFeatures(p.features);
    f.forEach((feat) => allFeatures.add(feat));
    return new Set(f);
  });

  if (allFeatures.size > 0) {
    // Section separator
    doc.rect(startX, rowY, tableWidth, 20).fill(BRAND_COLOR);
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(9);
    doc.text('Features', startX + 4, rowY + 5, { width: labelColW - 8 });
    rowY += 20;

    let featIdx = 0;
    for (const feat of allFeatures) {
      const bgColor = featIdx % 2 === 0 ? '#ffffff' : '#f9fafb';
      doc.rect(startX, rowY, tableWidth, 16).fill(bgColor);
      doc.fillColor('#333333').font('Helvetica').fontSize(8);
      doc.text(feat, startX + 4, rowY + 4, { width: labelColW - 8 });

      for (let i = 0; i < planFeatures.length; i++) {
        const cx = startX + labelColW + planColW * i;
        const hasFeature = planFeatures[i]!.has(feat);
        doc.fillColor(hasFeature ? '#16a34a' : '#dc2626').font('Helvetica-Bold');
        doc.text(hasFeature ? 'Yes' : '-', cx + 4, rowY + 4, { width: planColW - 8, align: 'center' });
      }
      rowY += 16;
      featIdx++;
    }
  }

  doc.y = rowY + 10;

  addPdfFooter(doc, 'Quote estimates are subject to change. Contact InsureOne for final pricing and terms.');

  const size = await writePdfToFile(doc, filePath);
  const filename = filenameFromPath(filePath);

  logger.info({ filename, size }, 'Generated quote comparison PDF');

  return { filename, url: urlFromFilename(filename), size, type: 'pdf' };
}

// ---------------------------------------------------------------------------
// Word Document Generators
// ---------------------------------------------------------------------------

const DOCX_BRAND_COLOR = '7C3AED';

function docxHeader(title: string): Paragraph[] {
  return [
    new Paragraph({
      children: [
        new TextRun({
          text: COMPANY_NAME,
          bold: true,
          size: 32,
          color: DOCX_BRAND_COLOR,
          font: 'Calibri',
        }),
        new TextRun({
          text: '  Insurance Services',
          size: 20,
          color: '666666',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: '',
        }),
      ],
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 6, color: DOCX_BRAND_COLOR },
      },
    }),
    new Paragraph({ children: [] }),
    new Paragraph({
      children: [
        new TextRun({
          text: title,
          bold: true,
          size: 28,
          color: DOCX_BRAND_COLOR,
          font: 'Calibri',
        }),
      ],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({ children: [] }),
  ];
}

function docxFooter(): Paragraph[] {
  return [
    new Paragraph({ children: [] }),
    new Paragraph({
      children: [
        new TextRun({
          text: '',
        }),
      ],
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
      },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Generated on ${formatDate(new Date().toISOString())} | ${COMPANY_NAME} Insurance Services`,
          size: 14,
          color: '999999',
          font: 'Calibri',
        }),
      ],
      alignment: AlignmentType.CENTER,
    }),
  ];
}

function docxLabelValue(label: string, value: string): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({ text: `${label}: `, bold: true, size: 22, font: 'Calibri' }),
      new TextRun({ text: value, size: 22, font: 'Calibri' }),
    ],
    spacing: { after: 80 },
  });
}

async function writeDocxToFile(document: Document, filePath: string): Promise<number> {
  const buffer = await Packer.toBuffer(document);
  await fs.promises.writeFile(filePath, buffer);
  const stats = await fs.promises.stat(filePath);
  return stats.size;
}

export async function generatePolicyChangeRequest(data: {
  endorsement: EndorsementData;
  policy: PolicyData;
  user: UserData;
}): Promise<GeneratedFile> {
  await ensureUploadDir();
  const filePath = generateFilePath('policy-change-request', 'docx');
  const { endorsement, policy, user } = data;

  const today = formatDate(new Date().toISOString());

  const document = new Document({
    sections: [
      {
        properties: {},
        children: [
          ...docxHeader('Policy Change Request'),

          // Date
          new Paragraph({
            children: [new TextRun({ text: today, size: 22, font: 'Calibri' })],
            alignment: AlignmentType.RIGHT,
            spacing: { after: 200 },
          }),

          // Addressee
          new Paragraph({
            children: [
              new TextRun({ text: `${COMPANY_NAME} Insurance Services`, bold: true, size: 22, font: 'Calibri' }),
            ],
          }),
          new Paragraph({
            children: [new TextRun({ text: 'Policy Endorsement Department', size: 22, font: 'Calibri' })],
            spacing: { after: 200 },
          }),

          // Subject
          new Paragraph({
            children: [
              new TextRun({ text: 'RE: Policy Change Request - ', bold: true, size: 22, font: 'Calibri' }),
              new TextRun({ text: policy.policyNumber, bold: true, size: 22, color: DOCX_BRAND_COLOR, font: 'Calibri' }),
            ],
            spacing: { after: 200 },
          }),

          // Salutation
          new Paragraph({
            children: [new TextRun({ text: 'Dear Policy Services Team,', size: 22, font: 'Calibri' })],
            spacing: { after: 200 },
          }),

          // Body paragraph 1
          new Paragraph({
            children: [
              new TextRun({
                text: `I, ${user.name}, am writing to formally request a change to my insurance policy. Below are the details of the requested endorsement:`,
                size: 22,
                font: 'Calibri',
              }),
            ],
            spacing: { after: 200 },
          }),

          // Policy details
          new Paragraph({
            children: [new TextRun({ text: 'Policy Information', bold: true, size: 24, color: DOCX_BRAND_COLOR, font: 'Calibri' })],
            spacing: { before: 200, after: 100 },
          }),
          docxLabelValue('Policy Number', policy.policyNumber),
          docxLabelValue('Policy Type', titleCase(policy.type)),
          docxLabelValue('Policy Status', titleCase(policy.status)),
          docxLabelValue('Current Premium', `${formatCents(policy.premium)} / ${policy.premiumFrequency}`),

          // Endorsement details
          new Paragraph({
            children: [new TextRun({ text: 'Requested Change', bold: true, size: 24, color: DOCX_BRAND_COLOR, font: 'Calibri' })],
            spacing: { before: 200, after: 100 },
          }),
          docxLabelValue('Change Type', titleCase(endorsement.type)),
          docxLabelValue('Description', endorsement.description),
          docxLabelValue('Request Status', titleCase(endorsement.status)),
          ...(endorsement.effectiveDate
            ? [docxLabelValue('Requested Effective Date', formatDate(endorsement.effectiveDate))]
            : []),

          // Closing
          new Paragraph({
            children: [
              new TextRun({
                text: 'I understand that this change may affect my premium and coverage terms. Please process this request at your earliest convenience and notify me of any adjustments to my policy.',
                size: 22,
                font: 'Calibri',
              }),
            ],
            spacing: { before: 200, after: 200 },
          }),

          new Paragraph({
            children: [new TextRun({ text: 'Thank you for your prompt attention to this matter.', size: 22, font: 'Calibri' })],
            spacing: { after: 200 },
          }),

          new Paragraph({
            children: [new TextRun({ text: 'Sincerely,', size: 22, font: 'Calibri' })],
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [new TextRun({ text: user.name, bold: true, size: 22, font: 'Calibri' })],
          }),
          new Paragraph({
            children: [new TextRun({ text: user.email, size: 20, color: '666666', font: 'Calibri' })],
          }),
          ...(user.phone
            ? [new Paragraph({ children: [new TextRun({ text: user.phone, size: 20, color: '666666', font: 'Calibri' })] })]
            : []),

          ...docxFooter(),
        ],
      },
    ],
  });

  const size = await writeDocxToFile(document, filePath);
  const filename = filenameFromPath(filePath);

  logger.info({ filename, size }, 'Generated policy change request DOCX');

  return { filename, url: urlFromFilename(filename), size, type: 'docx' };
}

export async function generateClaimNarrative(data: {
  claim: ClaimData;
  steps: ClaimStepData[];
  notes: ClaimNoteData[];
}): Promise<GeneratedFile> {
  await ensureUploadDir();
  const filePath = generateFilePath('claim-narrative', 'docx');
  const { claim, steps, notes } = data;

  const sortedSteps = [...steps].sort((a, b) => a.sortOrder - b.sortOrder);
  const sortedNotes = [...notes].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  const docChildren: (Paragraph | Table)[] = [
    ...docxHeader('Claim Narrative Report'),

    new Paragraph({
      children: [
        new TextRun({ text: `Claim #${claim.claimNumber}`, bold: true, size: 26, font: 'Calibri' }),
        new TextRun({ text: `    Status: ${titleCase(claim.status)}`, size: 22, color: '666666', font: 'Calibri' }),
      ],
      spacing: { after: 200 },
    }),

    new Paragraph({
      children: [new TextRun({ text: 'Incident Overview', bold: true, size: 24, color: DOCX_BRAND_COLOR, font: 'Calibri' })],
      spacing: { before: 100, after: 100 },
    }),

    new Paragraph({
      children: [
        new TextRun({
          text: `On ${formatDate(claim.incidentDate)}, an incident of type "${titleCase(claim.type)}" occurred at ${claim.incidentLocation}. `,
          size: 22,
          font: 'Calibri',
        }),
        new TextRun({
          text: `The claim was filed on ${formatDate(claim.filedDate)} with an amount claimed of ${formatCents(claim.amountClaimed)}.`,
          size: 22,
          font: 'Calibri',
        }),
      ],
      spacing: { after: 100 },
    }),

    new Paragraph({
      children: [
        new TextRun({ text: 'Description: ', bold: true, size: 22, font: 'Calibri' }),
        new TextRun({ text: claim.description, size: 22, font: 'Calibri' }),
      ],
      spacing: { after: 100 },
    }),
  ];

  if (claim.amountApproved != null) {
    docChildren.push(docxLabelValue('Amount Approved', formatCents(claim.amountApproved)));
  }
  if (claim.adjusterName) {
    docChildren.push(docxLabelValue('Assigned Adjuster', claim.adjusterName));
  }
  if (claim.repairShop) {
    docChildren.push(docxLabelValue('Repair Shop', claim.repairShop));
  }
  if (claim.estimatedResolution) {
    docChildren.push(docxLabelValue('Estimated Resolution', formatDate(claim.estimatedResolution)));
  }

  // Timeline table
  if (sortedSteps.length > 0) {
    docChildren.push(
      new Paragraph({
        children: [new TextRun({ text: 'Claim Timeline', bold: true, size: 24, color: DOCX_BRAND_COLOR, font: 'Calibri' })],
        spacing: { before: 200, after: 100 },
      }),
    );

    docChildren.push(
      new Table({
        rows: [
          new TableRow({
            children: ['Step', 'Status', 'Completed'].map(
              (header) =>
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [new TextRun({ text: header, bold: true, size: 20, color: 'FFFFFF', font: 'Calibri' })],
                    }),
                  ],
                  shading: { type: ShadingType.SOLID, fill: DOCX_BRAND_COLOR, color: DOCX_BRAND_COLOR },
                  width: { size: 33, type: WidthType.PERCENTAGE },
                }),
            ),
          }),
          ...sortedSteps.map(
            (step) =>
              new TableRow({
                children: [
                  step.label,
                  titleCase(step.status),
                  step.completedAt ? formatShortDate(step.completedAt) : 'Pending',
                ].map(
                  (text) =>
                    new TableCell({
                      children: [
                        new Paragraph({ children: [new TextRun({ text, size: 20, font: 'Calibri' })] }),
                      ],
                      width: { size: 33, type: WidthType.PERCENTAGE },
                    }),
                ),
              }),
          ),
        ],
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
      }),
    );
  }

  // Notes
  if (sortedNotes.length > 0) {
    docChildren.push(
      new Paragraph({
        children: [new TextRun({ text: 'Notes & Communications', bold: true, size: 24, color: DOCX_BRAND_COLOR, font: 'Calibri' })],
        spacing: { before: 200, after: 100 },
      }),
    );

    for (const note of sortedNotes) {
      docChildren.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `[${formatShortDate(note.createdAt)}] ${titleCase(note.authorType)}: `,
              bold: true,
              size: 20,
              color: '666666',
              font: 'Calibri',
            }),
            new TextRun({ text: note.content, size: 20, font: 'Calibri' }),
          ],
          spacing: { after: 80 },
        }),
      );
    }
  }

  docChildren.push(...docxFooter());

  const document = new Document({
    sections: [
      {
        properties: {},
        children: docChildren,
      },
    ],
  });

  const size = await writeDocxToFile(document, filePath);
  const filename = filenameFromPath(filePath);

  logger.info({ filename, size }, 'Generated claim narrative DOCX');

  return { filename, url: urlFromFilename(filename), size, type: 'docx' };
}

export async function generateCoverageSummary(data: {
  policy: PolicyData;
  coverages: CoverageData[];
}): Promise<GeneratedFile> {
  await ensureUploadDir();
  const filePath = generateFilePath('coverage-summary', 'docx');
  const { policy, coverages } = data;

  const docChildren: (Paragraph | Table)[] = [
    ...docxHeader('Coverage Summary'),

    // Policy info
    new Paragraph({
      children: [new TextRun({ text: 'Policy Overview', bold: true, size: 24, color: DOCX_BRAND_COLOR, font: 'Calibri' })],
      spacing: { before: 100, after: 100 },
    }),
    docxLabelValue('Policy Number', policy.policyNumber),
    docxLabelValue('Policy Name', policy.displayName),
    docxLabelValue('Type', titleCase(policy.type)),
    docxLabelValue('Status', titleCase(policy.status)),
    docxLabelValue('Effective Period', `${formatDate(policy.validFrom)} to ${formatDate(policy.validUntil)}`),
    docxLabelValue('Premium', `${formatCents(policy.premium)} / ${policy.premiumFrequency}`),
    docxLabelValue('Overall Deductible', formatCents(policy.deductible)),
    docxLabelValue('Overall Coverage Limit', formatCents(policy.coverageLimit)),

    new Paragraph({ children: [] }),

    // Coverage details heading
    new Paragraph({
      children: [new TextRun({ text: 'Coverage Details', bold: true, size: 24, color: DOCX_BRAND_COLOR, font: 'Calibri' })],
      spacing: { before: 200, after: 100 },
    }),

    new Paragraph({
      children: [
        new TextRun({
          text: 'The following table outlines the individual coverage components included in your policy. Each coverage has its own limit and deductible amounts.',
          size: 22,
          font: 'Calibri',
        }),
      ],
      spacing: { after: 100 },
    }),
  ];

  if (coverages.length > 0) {
    // Coverage table
    docChildren.push(
      new Table({
        rows: [
          new TableRow({
            children: ['Coverage', 'Description', 'Limit', 'Deductible', 'Included'].map(
              (header) =>
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [new TextRun({ text: header, bold: true, size: 18, color: 'FFFFFF', font: 'Calibri' })],
                    }),
                  ],
                  shading: { type: ShadingType.SOLID, fill: DOCX_BRAND_COLOR, color: DOCX_BRAND_COLOR },
                  width: { size: 20, type: WidthType.PERCENTAGE },
                }),
            ),
          }),
          ...coverages.map(
            (cov) =>
              new TableRow({
                children: [
                  cov.name,
                  cov.description,
                  cov.isIncluded ? formatCents(cov.limitAmount) : '-',
                  cov.isIncluded ? formatCents(cov.deductibleAmount) : '-',
                  cov.isIncluded ? 'Yes' : 'No',
                ].map(
                  (text) =>
                    new TableCell({
                      children: [
                        new Paragraph({ children: [new TextRun({ text, size: 18, font: 'Calibri' })] }),
                      ],
                      width: { size: 20, type: WidthType.PERCENTAGE },
                    }),
                ),
              }),
          ),
        ],
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
      }),
    );

    // Individual coverage explanations
    docChildren.push(
      new Paragraph({
        children: [new TextRun({ text: 'Coverage Explanations', bold: true, size: 24, color: DOCX_BRAND_COLOR, font: 'Calibri' })],
        spacing: { before: 300, after: 100 },
      }),
    );

    for (const cov of coverages) {
      docChildren.push(
        new Paragraph({
          children: [
            new TextRun({
              text: cov.name,
              bold: true,
              size: 22,
              font: 'Calibri',
            }),
            new TextRun({
              text: cov.isIncluded ? '  (Included)' : '  (Not Included)',
              size: 20,
              color: cov.isIncluded ? '16A34A' : 'DC2626',
              font: 'Calibri',
            }),
          ],
          spacing: { before: 120, after: 40 },
        }),
      );

      docChildren.push(
        new Paragraph({
          children: [new TextRun({ text: cov.description, size: 20, font: 'Calibri' })],
          spacing: { after: 40 },
        }),
      );

      if (cov.isIncluded) {
        docChildren.push(
          new Paragraph({
            children: [
              new TextRun({ text: `Limit: ${formatCents(cov.limitAmount)}  |  Deductible: ${formatCents(cov.deductibleAmount)}`, size: 20, color: '666666', font: 'Calibri' }),
            ],
            spacing: { after: 80 },
          }),
        );
      }
    }
  } else {
    docChildren.push(
      new Paragraph({
        children: [new TextRun({ text: 'No coverage details are available for this policy.', size: 22, font: 'Calibri', color: '666666' })],
      }),
    );
  }

  docChildren.push(
    new Paragraph({
      children: [
        new TextRun({
          text: 'Note: This summary is for your reference and does not modify the terms of your insurance policy. Please refer to your official policy documents for complete terms and conditions.',
          size: 18,
          italics: true,
          color: '999999',
          font: 'Calibri',
        }),
      ],
      spacing: { before: 300, after: 100 },
    }),
  );

  docChildren.push(...docxFooter());

  const document = new Document({
    sections: [
      {
        properties: {},
        children: docChildren,
      },
    ],
  });

  const size = await writeDocxToFile(document, filePath);
  const filename = filenameFromPath(filePath);

  logger.info({ filename, size }, 'Generated coverage summary DOCX');

  return { filename, url: urlFromFilename(filename), size, type: 'docx' };
}
