import { Router } from 'express';
import { authMiddleware, customerOnly } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  listPaymentsQuery,
  makePaymentBody,
  addPaymentMethodBody,
  updatePaymentMethodBody,
  paperlessBody,
} from './billing.validators.js';
import {
  listPayments,
  upcomingPayments,
  payInvoice,
  listPaymentMethods,
  createPaymentMethod,
  editPaymentMethod,
  removePaymentMethod,
  listInvoices,
  invoiceDetail,
  invoiceDownload,
  setPaperless,
} from './billing.controller.js';

export const billingRoutes = Router();

billingRoutes.use(authMiddleware, customerOnly);

// Payments
billingRoutes.get('/payments', validate(listPaymentsQuery, 'query'), listPayments);
billingRoutes.get('/payments/upcoming', upcomingPayments);
billingRoutes.post('/payments/:id/pay', validate(makePaymentBody), payInvoice);

// Payment methods
billingRoutes.get('/payment-methods', listPaymentMethods);
billingRoutes.post('/payment-methods', validate(addPaymentMethodBody), createPaymentMethod);
billingRoutes.put('/payment-methods/:id', validate(updatePaymentMethodBody), editPaymentMethod);
billingRoutes.delete('/payment-methods/:id', removePaymentMethod);

// Invoices
billingRoutes.get('/invoices', listInvoices);
billingRoutes.get('/invoices/:id', invoiceDetail);
billingRoutes.get('/invoices/:id/download', invoiceDownload);

// Paperless
billingRoutes.put('/paperless', validate(paperlessBody), setPaperless);
