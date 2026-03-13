import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware.js';
import {
  authMiddleware,
  customerOnly,
} from '../../middleware/auth.middleware.js';
import { auditLog } from '../../middleware/audit.middleware.js';
import {
  fileClaimBody,
  uploadClaimDocBody,
  addNoteBody,
  listClaimsQuery,
} from './claim.validators.js';
import {
  listClaims,
  getClaim,
  fileNewClaim,
  uploadDoc,
  addNote,
  acceptClaimSettlement,
  rejectClaimSettlement,
} from './claim.controller.js';

export const claimRoutes = Router();

claimRoutes.use(authMiddleware, customerOnly);

// List & detail
claimRoutes.get('/', validate(listClaimsQuery, 'query'), listClaims);
claimRoutes.get('/:id', getClaim);

// File new claim
claimRoutes.post(
  '/',
  validate(fileClaimBody),
  auditLog('file_claim', 'claim'),
  fileNewClaim,
);

// Documents
claimRoutes.post(
  '/:id/documents',
  validate(uploadClaimDocBody),
  auditLog('upload_document', 'claim'),
  uploadDoc,
);

// Notes
claimRoutes.post(
  '/:id/notes',
  validate(addNoteBody),
  addNote,
);

// Settlement
claimRoutes.post(
  '/:id/accept-settlement',
  auditLog('accept_settlement', 'claim'),
  acceptClaimSettlement,
);
claimRoutes.post(
  '/:id/reject-settlement',
  auditLog('reject_settlement', 'claim'),
  rejectClaimSettlement,
);
