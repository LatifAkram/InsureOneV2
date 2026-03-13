import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware.js';
import {
  authMiddleware,
  customerOnly,
} from '../../middleware/auth.middleware.js';
import { auditLog } from '../../middleware/audit.middleware.js';
import {
  listPoliciesQuery,
  endorsementBody,
  documentUploadBody,
} from './policy.validators.js';
import {
  listPolicies,
  getPolicy,
  getCoverages,
  getDocuments,
  uploadDoc,
  submitEndorsement,
  listEndorsements,
  renewPolicy,
  cancelPolicy,
  reinstatePolicy,
} from './policy.controller.js';

export const policyRoutes = Router();

policyRoutes.use(authMiddleware, customerOnly);

// List & detail
policyRoutes.get('/', validate(listPoliciesQuery, 'query'), listPolicies);
policyRoutes.get('/:id', getPolicy);

// Coverages
policyRoutes.get('/:id/coverages', getCoverages);

// Documents
policyRoutes.get('/:id/documents', getDocuments);
policyRoutes.post(
  '/:id/documents',
  validate(documentUploadBody),
  auditLog('upload_document', 'policy'),
  uploadDoc,
);

// Endorsements
policyRoutes.post(
  '/:id/endorsements',
  validate(endorsementBody),
  auditLog('request_endorsement', 'policy'),
  submitEndorsement,
);
policyRoutes.get('/:id/endorsements', listEndorsements);

// Renewal / Cancellation / Reinstatement
policyRoutes.post(
  '/:id/renew',
  auditLog('request_renewal', 'policy'),
  renewPolicy,
);
policyRoutes.post(
  '/:id/cancel',
  auditLog('request_cancellation', 'policy'),
  cancelPolicy,
);
policyRoutes.post(
  '/:id/reinstate',
  auditLog('request_reinstatement', 'policy'),
  reinstatePolicy,
);
