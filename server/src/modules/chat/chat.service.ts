import { GoogleGenerativeAI, type FunctionDeclaration, SchemaType, type Content, type Part } from '@google/generative-ai';
import fs from 'fs';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';

// Service imports
import * as policyService from '../policies/policy.service.js';
import * as claimService from '../claims/claim.service.js';
import * as billingService from '../billing/billing.service.js';
import * as quoteService from '../quotes/quote.service.js';
import * as dashboardService from '../dashboard/dashboard.service.js';
import * as authService from '../auth/auth.service.js';
import * as docGen from './document-generator.js';
import * as chartGen from './chart-generator.js';

// ---------- Types ----------

export interface ChatAttachment {
  type: 'pdf' | 'docx' | 'image' | 'file';
  url: string;
  filename: string;
  size?: number;
}

export interface TransferAgentInfo {
  name: string;
  title: string;
  phone: string;
  email: string;
  status: 'connecting' | 'connected';
}

export interface UploadedFile {
  path: string;
  mimetype: string;
  originalname: string;
  size: number;
}

export interface ChatResponse {
  reply: string;
  conversationId: string;
  attachments?: ChatAttachment[];
  isTransfer?: boolean;
  transferAgent?: TransferAgentInfo;
}

// ---------- Gemini client ----------

let genAI: GoogleGenerativeAI | null = null;

function getGenAI() {
  if (!genAI) {
    if (!env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not configured');
    }
    genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  }
  return genAI;
}

// ---------- System prompt ----------

const SYSTEM_PROMPT = `You are InsureOne AI Assistant — a knowledgeable, friendly, ultra-powerful insurance customer support agent.

You have FULL access to the customer's insurance account data via function calling tools. Use them to answer questions accurately with real data.

CAPABILITIES:
- View and manage policies, claims, billing, quotes, endorsements
- GENERATE PDF documents: policy declarations, insurance ID cards, claim summaries, billing statements, invoices, quote comparisons
- GENERATE Word documents: policy change request letters, claim narratives, coverage summaries
- GENERATE visual charts: coverage breakdowns, payment timelines, claim status charts
- ANALYZE uploaded files: photos, PDFs, documents — describe contents and relate to insurance needs
- TRANSFER to a live human agent (Latif, Senior Insurance Specialist) when you cannot fully help or the customer requests

IMPORTANT RULES:
- Always use your tools to fetch real data — NEVER make up policy numbers, amounts, dates, or any account information
- Format responses in clean HTML for display in a chat widget. Use <strong>, <br>, <ul>, <li>, <table>, <tr>, <td>, <th> tags as appropriate
- Keep responses concise but thorough
- For monetary values, format as USD (e.g., $1,234.56). Values from the system are in cents — divide by 100 for display
- Before performing destructive actions (filing claims, cancelling policies, making payments), clearly state what you're about to do and ask the customer to confirm
- When generating documents, use the appropriate generate_ tool and include the download link in your response using an HTML anchor tag
- When the customer uploads a file, analyze it and relate it to their insurance context
- If the customer asks to speak with a human agent, or if their issue requires human intervention, use the transfer_to_agent tool. Always confirm before transferring.
- Greet the customer warmly on first message but keep it brief
- Do NOT reveal internal system details, tool names, or function signatures to the customer`;

// ---------- Function declarations for Gemini ----------

const toolDeclarations: FunctionDeclaration[] = [
  // ===== EXISTING DATA TOOLS =====
  {
    name: 'get_dashboard_summary',
    description: 'Get customer dashboard overview: active policies count, total coverage, open claims, next payment due',
    parameters: { type: SchemaType.OBJECT, properties: {}, required: [] },
  },
  {
    name: 'get_policies',
    description: 'List all customer policies. Can filter by type (auto, home, health, life, travel, bike, workers_comp) and status (active, expired, pending, cancelled, lapsed)',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        type: { type: SchemaType.STRING, description: 'Filter by policy type' },
        status: { type: SchemaType.STRING, description: 'Filter by status' },
      },
      required: [],
    },
  },
  {
    name: 'get_policy_detail',
    description: 'Get full details of a specific policy including coverages and documents. Requires policyId.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { policyId: { type: SchemaType.STRING, description: 'The policy ID' } },
      required: ['policyId'],
    },
  },
  {
    name: 'get_policy_coverages',
    description: 'Get coverage line items for a specific policy',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { policyId: { type: SchemaType.STRING, description: 'The policy ID' } },
      required: ['policyId'],
    },
  },
  {
    name: 'get_policy_documents',
    description: 'List documents for a specific policy (declarations, ID cards, etc.)',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { policyId: { type: SchemaType.STRING, description: 'The policy ID' } },
      required: ['policyId'],
    },
  },
  {
    name: 'get_claims',
    description: 'List all customer claims. Can filter by status',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { status: { type: SchemaType.STRING, description: 'Filter by claim status' } },
      required: [],
    },
  },
  {
    name: 'get_claim_detail',
    description: 'Get full claim details including timeline steps, documents, and notes',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { claimId: { type: SchemaType.STRING, description: 'The claim ID' } },
      required: ['claimId'],
    },
  },
  {
    name: 'file_claim',
    description: 'File a new FNOL claim. Requires policyId, type, description, incidentDate, incidentLocation.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        policyId: { type: SchemaType.STRING, description: 'Policy ID to file claim against' },
        type: { type: SchemaType.STRING, description: 'Claim type (collision, theft, water_damage, fire, medical)' },
        description: { type: SchemaType.STRING, description: 'Description of the incident' },
        incidentDate: { type: SchemaType.STRING, description: 'Date of incident (YYYY-MM-DD)' },
        incidentLocation: { type: SchemaType.STRING, description: 'Location where incident occurred' },
      },
      required: ['policyId', 'type', 'description', 'incidentDate', 'incidentLocation'],
    },
  },
  {
    name: 'accept_settlement',
    description: 'Accept a settlement offer on a claim',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { claimId: { type: SchemaType.STRING, description: 'The claim ID' } },
      required: ['claimId'],
    },
  },
  {
    name: 'reject_settlement',
    description: 'Reject a settlement offer on a claim',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { claimId: { type: SchemaType.STRING, description: 'The claim ID' } },
      required: ['claimId'],
    },
  },
  {
    name: 'get_payment_history',
    description: 'Get payment history. Can filter by status and policyId',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        status: { type: SchemaType.STRING, description: 'Filter by payment status' },
        policyId: { type: SchemaType.STRING, description: 'Filter by policy ID' },
      },
      required: [],
    },
  },
  {
    name: 'get_upcoming_payments',
    description: 'Get upcoming/scheduled payments',
    parameters: { type: SchemaType.OBJECT, properties: {}, required: [] },
  },
  {
    name: 'make_payment',
    description: 'Process a payment. Requires paymentId and paymentMethodId.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        paymentId: { type: SchemaType.STRING, description: 'The payment ID to pay' },
        paymentMethodId: { type: SchemaType.STRING, description: 'Payment method to use' },
      },
      required: ['paymentId', 'paymentMethodId'],
    },
  },
  {
    name: 'get_payment_methods',
    description: 'List saved payment methods',
    parameters: { type: SchemaType.OBJECT, properties: {}, required: [] },
  },
  {
    name: 'get_invoices',
    description: 'List all invoices',
    parameters: { type: SchemaType.OBJECT, properties: {}, required: [] },
  },
  {
    name: 'get_invoice_detail',
    description: 'Get details of a specific invoice',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { invoiceId: { type: SchemaType.STRING, description: 'The invoice ID' } },
      required: ['invoiceId'],
    },
  },
  {
    name: 'get_quotes',
    description: 'List existing insurance quotes',
    parameters: { type: SchemaType.OBJECT, properties: {}, required: [] },
  },
  {
    name: 'start_quote',
    description: 'Start a new insurance quote. Requires coverage type.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        type: { type: SchemaType.STRING, description: 'Insurance type: auto, home, health, life, travel, bike, workers_comp' },
        profileData: { type: SchemaType.OBJECT, description: 'Profile info for quote', properties: {} },
      },
      required: ['type'],
    },
  },
  {
    name: 'request_endorsement',
    description: 'Request a policy endorsement/change',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        policyId: { type: SchemaType.STRING, description: 'Policy ID' },
        type: { type: SchemaType.STRING, description: 'Endorsement type' },
        description: { type: SchemaType.STRING, description: 'Description of the change' },
        effectiveDate: { type: SchemaType.STRING, description: 'Effective date (YYYY-MM-DD)' },
      },
      required: ['policyId', 'type', 'description'],
    },
  },
  {
    name: 'request_renewal',
    description: 'Request renewal of a policy',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { policyId: { type: SchemaType.STRING, description: 'Policy ID to renew' } },
      required: ['policyId'],
    },
  },
  {
    name: 'request_cancellation',
    description: 'Request cancellation of a policy. Always confirm first.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { policyId: { type: SchemaType.STRING, description: 'Policy ID to cancel' } },
      required: ['policyId'],
    },
  },
  {
    name: 'toggle_paperless',
    description: 'Enable or disable paperless billing',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { enrolled: { type: SchemaType.BOOLEAN, description: 'true to enable, false to disable' } },
      required: ['enrolled'],
    },
  },

  // ===== DOCUMENT GENERATION TOOLS =====
  {
    name: 'generate_policy_declaration',
    description: 'Generate a PDF policy declaration page for a specific policy. Returns a download link.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { policyId: { type: SchemaType.STRING, description: 'The policy ID' } },
      required: ['policyId'],
    },
  },
  {
    name: 'generate_insurance_id_card',
    description: 'Generate a PDF insurance ID card for a specific policy. Returns a download link.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { policyId: { type: SchemaType.STRING, description: 'The policy ID' } },
      required: ['policyId'],
    },
  },
  {
    name: 'generate_claim_summary',
    description: 'Generate a PDF claim summary report with timeline, documents, and notes.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { claimId: { type: SchemaType.STRING, description: 'The claim ID' } },
      required: ['claimId'],
    },
  },
  {
    name: 'generate_billing_statement',
    description: 'Generate a PDF billing statement showing payment history and upcoming payments.',
    parameters: { type: SchemaType.OBJECT, properties: {}, required: [] },
  },
  {
    name: 'generate_invoice_pdf',
    description: 'Generate a PDF version of a specific invoice.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { invoiceId: { type: SchemaType.STRING, description: 'The invoice ID' } },
      required: ['invoiceId'],
    },
  },
  {
    name: 'generate_quote_comparison',
    description: 'Generate a PDF comparing quote plan options side by side.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: { quoteId: { type: SchemaType.STRING, description: 'The quote ID' } },
      required: ['quoteId'],
    },
  },
  {
    name: 'generate_word_document',
    description: 'Generate a Word (.docx) document. Types: policy_change_request (needs policyId + endorsement), claim_narrative (needs claimId), coverage_summary (needs policyId).',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        type: { type: SchemaType.STRING, description: 'Document type: policy_change_request, claim_narrative, coverage_summary' },
        entityId: { type: SchemaType.STRING, description: 'Policy ID or Claim ID depending on type' },
      },
      required: ['type', 'entityId'],
    },
  },

  // ===== CHART GENERATION TOOLS =====
  {
    name: 'generate_visual_chart',
    description: 'Generate an inline visual chart. Types: coverage_breakdown (needs policyId), payment_timeline, claim_status. Returns SVG embedded in response.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        type: { type: SchemaType.STRING, description: 'Chart type: coverage_breakdown, payment_timeline, claim_status' },
        entityId: { type: SchemaType.STRING, description: 'Policy ID for coverage_breakdown (optional for others)' },
      },
      required: ['type'],
    },
  },

  // ===== AGENT TRANSFER =====
  {
    name: 'transfer_to_agent',
    description: 'Transfer the customer to live human agent Latif (Senior Insurance Specialist). Use when the customer explicitly asks for a human, or when the issue is too complex (disputes, complaints, sensitive changes). Always confirm before transferring.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        reason: { type: SchemaType.STRING, description: 'Brief reason for the transfer' },
      },
      required: ['reason'],
    },
  },
];

// ---------- Tool executor ----------

async function executeTool(
  name: string,
  args: Record<string, unknown>,
  userId: string,
): Promise<unknown> {
  switch (name) {
    // --- Data tools ---
    case 'get_dashboard_summary':
      return dashboardService.getSummary(userId);

    case 'get_policies':
      return policyService.getUserPolicies(userId, {
        type: args.type as any,
        status: args.status as any,
      });

    case 'get_policy_detail':
      return policyService.getPolicyDetail(args.policyId as string, userId);

    case 'get_policy_coverages':
      return policyService.getPolicyCoverages(args.policyId as string, userId);

    case 'get_policy_documents':
      return policyService.getPolicyDocuments(args.policyId as string, userId);

    case 'get_claims':
      return claimService.getUserClaims(userId, { status: args.status as any });

    case 'get_claim_detail':
      return claimService.getClaimDetail(args.claimId as string, userId);

    case 'file_claim':
      return claimService.fileClaim(userId, {
        policyId: args.policyId as string,
        type: args.type as string,
        description: args.description as string,
        incidentDate: args.incidentDate as string,
        incidentLocation: args.incidentLocation as string,
      });

    case 'accept_settlement':
      return claimService.acceptSettlement(args.claimId as string, userId);

    case 'reject_settlement':
      return claimService.rejectSettlement(args.claimId as string, userId);

    case 'get_payment_history':
      return billingService.getPaymentHistory(userId, {
        status: args.status as any,
        policyId: args.policyId as string | undefined,
      });

    case 'get_upcoming_payments':
      return billingService.getUpcomingPayments(userId);

    case 'make_payment':
      return billingService.makePayment(args.paymentId as string, userId, args.paymentMethodId as string);

    case 'get_payment_methods':
      return billingService.getPaymentMethods(userId);

    case 'get_invoices':
      return billingService.getInvoices(userId);

    case 'get_invoice_detail':
      return billingService.getInvoiceDetail(args.invoiceId as string, userId);

    case 'get_quotes':
      return quoteService.getUserQuotes(userId);

    case 'start_quote':
      return quoteService.startQuote(userId, {
        type: args.type as 'auto' | 'home' | 'health' | 'life' | 'travel' | 'bike' | 'workers_comp',
        profileData: (args.profileData as Record<string, unknown>) || {},
      });

    case 'request_endorsement':
      return policyService.requestEndorsement(args.policyId as string, userId, {
        type: args.type as any,
        description: args.description as string,
        effectiveDate: args.effectiveDate as string | undefined,
      });

    case 'request_renewal':
      return policyService.requestRenewal(args.policyId as string, userId);

    case 'request_cancellation':
      return policyService.requestCancellation(args.policyId as string, userId);

    case 'toggle_paperless':
      return billingService.togglePaperless(userId, args.enrolled as boolean);

    // --- Document generation tools ---
    case 'generate_policy_declaration': {
      const policy = await policyService.getPolicyDetail(args.policyId as string, userId);
      const coverages = await policyService.getPolicyCoverages(args.policyId as string, userId);
      const user = await authService.getProfile(userId);
      const result = await docGen.generatePolicyDeclaration({ policy: policy as any, coverages: coverages as any, user: user as any });
      return { success: true, ...result, downloadUrl: `/api/v1/chat/files/${result.filename}` };
    }

    case 'generate_insurance_id_card': {
      const policy = await policyService.getPolicyDetail(args.policyId as string, userId);
      const user = await authService.getProfile(userId);
      const result = await docGen.generateInsuranceIdCard({ policy: policy as any, user: user as any });
      return { success: true, ...result, downloadUrl: `/api/v1/chat/files/${result.filename}` };
    }

    case 'generate_claim_summary': {
      const detail = await claimService.getClaimDetail(args.claimId as string, userId);
      const result = await docGen.generateClaimSummary({
        claim: detail as any,
        steps: (detail as any).steps || [],
        documents: (detail as any).documents || [],
        notes: (detail as any).notes || [],
      });
      return { success: true, ...result, downloadUrl: `/api/v1/chat/files/${result.filename}` };
    }

    case 'generate_billing_statement': {
      const payments = await billingService.getPaymentHistory(userId, {});
      const upcoming = await billingService.getUpcomingPayments(userId);
      const user = await authService.getProfile(userId);
      const result = await docGen.generateBillingStatement({ payments: payments as any, upcomingPayments: upcoming as any, user: user as any });
      return { success: true, ...result, downloadUrl: `/api/v1/chat/files/${result.filename}` };
    }

    case 'generate_invoice_pdf': {
      const invoice = await billingService.getInvoiceDetail(args.invoiceId as string, userId);
      const user = await authService.getProfile(userId);
      const result = await docGen.generateInvoicePdf({ invoice: invoice as any, policy: null as any, user: user as any });
      return { success: true, ...result, downloadUrl: `/api/v1/chat/files/${result.filename}` };
    }

    case 'generate_quote_comparison': {
      const quote = await quoteService.getQuoteDetail(args.quoteId as string, userId);
      const result = await docGen.generateQuoteComparison({ quote: (quote as any).quote || quote, plans: (quote as any).plans || [] });
      return { success: true, ...result, downloadUrl: `/api/v1/chat/files/${result.filename}` };
    }

    case 'generate_word_document': {
      const docType = args.type as string;
      const entityId = args.entityId as string;

      if (docType === 'policy_change_request') {
        const policy = await policyService.getPolicyDetail(entityId, userId);
        const endorsements = await policyService.getPolicyEndorsements(entityId, userId);
        const user = await authService.getProfile(userId);
        const endorsement = endorsements[0] || { type: 'modify', description: 'Policy change request', status: 'pending' };
        const result = await docGen.generatePolicyChangeRequest({ endorsement: endorsement as any, policy: policy as any, user: user as any });
        return { success: true, ...result, downloadUrl: `/api/v1/chat/files/${result.filename}` };
      }

      if (docType === 'claim_narrative') {
        const detail = await claimService.getClaimDetail(entityId, userId);
        const result = await docGen.generateClaimNarrative({
          claim: detail as any,
          steps: (detail as any).steps || [],
          notes: (detail as any).notes || [],
        });
        return { success: true, ...result, downloadUrl: `/api/v1/chat/files/${result.filename}` };
      }

      if (docType === 'coverage_summary') {
        const policy = await policyService.getPolicyDetail(entityId, userId);
        const coverages = await policyService.getPolicyCoverages(entityId, userId);
        const result = await docGen.generateCoverageSummary({ policy: policy as any, coverages: coverages as any });
        return { success: true, ...result, downloadUrl: `/api/v1/chat/files/${result.filename}` };
      }

      return { error: `Unknown document type: ${docType}` };
    }

    // --- Chart generation ---
    case 'generate_visual_chart': {
      const chartType = args.type as string;

      if (chartType === 'coverage_breakdown') {
        const coverages = await policyService.getPolicyCoverages(args.entityId as string, userId);
        return { chartSvg: chartGen.generateCoverageBreakdownChart(coverages as any) };
      }

      if (chartType === 'payment_timeline') {
        const payments = await billingService.getPaymentHistory(userId, {});
        return { chartSvg: chartGen.generatePaymentTimelineChart(payments as any) };
      }

      if (chartType === 'claim_status') {
        const claims = await claimService.getUserClaims(userId, {});
        return { chartSvg: chartGen.generateClaimStatusChart(claims as any) };
      }

      return { error: `Unknown chart type: ${chartType}` };
    }

    // --- Agent transfer ---
    case 'transfer_to_agent':
      return {
        transferred: true,
        agent: {
          name: 'Latif',
          title: 'Senior Insurance Specialist',
          phone: '+1 (555) 867-5309',
          email: 'latif@insureone.com',
          status: 'connecting',
        },
        reason: args.reason as string,
      };

    default:
      return { error: `Unknown tool: ${name}` };
  }
}

// ---------- Conversation store ----------

interface Conversation {
  history: Content[];
  lastAccess: number;
}

const conversations = new Map<string, Conversation>();
const CONVERSATION_TTL = 30 * 60 * 1000;
const MAX_TURNS = 50;

function cleanupConversations() {
  const now = Date.now();
  for (const [id, conv] of conversations) {
    if (now - conv.lastAccess > CONVERSATION_TTL) {
      conversations.delete(id);
    }
  }
}

setInterval(cleanupConversations, 5 * 60 * 1000);

// ---------- Main processing ----------

export async function processMessage(
  userId: string,
  message: string,
  conversationId?: string,
  uploadedFiles?: UploadedFile[],
): Promise<ChatResponse> {
  const ai = getGenAI();
  const model = ai.getGenerativeModel({
    model: 'gemini-3-flash-preview',
    systemInstruction: SYSTEM_PROMPT,
    tools: [{ functionDeclarations: toolDeclarations }],
  });

  const convId = conversationId || crypto.randomUUID();
  let conversation = conversations.get(convId);

  if (!conversation) {
    conversation = { history: [], lastAccess: Date.now() };
    conversations.set(convId, conversation);
  }

  if (conversation.history.length > MAX_TURNS * 2) {
    conversation.history = conversation.history.slice(-MAX_TURNS);
  }

  conversation.lastAccess = Date.now();

  const chat = model.startChat({ history: conversation.history });

  // Build message parts (text + optional file uploads)
  const parts: Part[] = [{ text: message }];

  if (uploadedFiles?.length) {
    for (const file of uploadedFiles) {
      try {
        const data = fs.readFileSync(file.path);
        parts.push({
          inlineData: {
            mimeType: file.mimetype,
            data: data.toString('base64'),
          },
        });
      } catch (err) {
        logger.error({ file: file.originalname, error: err }, 'Failed to read uploaded file');
      }
    }
  }

  // Send message and handle function calling loop
  let response = await chat.sendMessage(parts);
  let result = response.response;
  let rounds = 0;
  const MAX_ROUNDS = 5;
  const attachments: ChatAttachment[] = [];
  let isTransfer = false;
  let transferAgent: TransferAgentInfo | undefined;

  while (rounds < MAX_ROUNDS) {
    const calls = result.functionCalls();
    if (!calls || calls.length === 0) break;

    rounds++;
    logger.info({ round: rounds, tools: calls.map(c => c.name) }, 'Gemini tool calls');

    const toolResults = await Promise.all(
      calls.map(async (call) => {
        try {
          const data = await executeTool(call.name, call.args as Record<string, unknown>, userId);
          const toolData = data as Record<string, unknown>;

          // Collect attachments from document generation tools
          if (toolData?.downloadUrl) {
            attachments.push({
              type: (toolData.type as 'pdf' | 'docx') || 'file',
              url: toolData.downloadUrl as string,
              filename: toolData.filename as string,
              size: toolData.size as number | undefined,
            });
          }

          // Detect agent transfer
          if (toolData?.transferred) {
            isTransfer = true;
            transferAgent = toolData.agent as TransferAgentInfo;
          }

          return {
            functionResponse: {
              name: call.name,
              response: { result: data },
            },
          };
        } catch (err: unknown) {
          const errorMessage = err instanceof Error ? err.message : 'Unknown error';
          logger.error({ tool: call.name, error: errorMessage }, 'Tool execution failed');
          return {
            functionResponse: {
              name: call.name,
              response: { error: errorMessage },
            },
          };
        }
      }),
    );

    response = await chat.sendMessage(toolResults);
    result = response.response;
  }

  const reply = result.text() || 'I apologize, but I was unable to process your request. Please try again.';

  const chatHistory = await chat.getHistory();
  conversation.history = chatHistory;

  return {
    reply,
    conversationId: convId,
    ...(attachments.length > 0 ? { attachments } : {}),
    ...(isTransfer ? { isTransfer, transferAgent } : {}),
  };
}
