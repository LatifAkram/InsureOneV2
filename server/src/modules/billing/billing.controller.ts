import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import {
  getPaymentHistory,
  getUpcomingPayments,
  makePayment,
  getPaymentMethods,
  addPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod,
  getInvoices,
  getInvoiceDetail,
  downloadInvoice,
  togglePaperless,
} from './billing.service.js';

export const listPayments = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await getPaymentHistory(req.userId!, req.query);
    res.status(200).json({ payments: data });
  },
);

export const upcomingPayments = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await getUpcomingPayments(req.userId!);
    res.status(200).json({ payments: data });
  },
);

export const payInvoice = asyncHandler(
  async (req: Request, res: Response) => {
    const payment = await makePayment(
      req.params.id as string,
      req.userId!,
      req.body.paymentMethodId,
    );
    res.status(200).json({ payment });
  },
);

export const listPaymentMethods = asyncHandler(
  async (req: Request, res: Response) => {
    const methods = await getPaymentMethods(req.userId!);
    res.status(200).json({ paymentMethods: methods });
  },
);

export const createPaymentMethod = asyncHandler(
  async (req: Request, res: Response) => {
    const method = await addPaymentMethod(req.userId!, req.body);
    res.status(201).json({ paymentMethod: method });
  },
);

export const editPaymentMethod = asyncHandler(
  async (req: Request, res: Response) => {
    const method = await updatePaymentMethod(
      req.params.id as string,
      req.userId!,
      req.body,
    );
    res.status(200).json({ paymentMethod: method });
  },
);

export const removePaymentMethod = asyncHandler(
  async (req: Request, res: Response) => {
    await deletePaymentMethod(req.params.id as string, req.userId!);
    res.status(200).json({ message: 'Payment method deleted' });
  },
);

export const listInvoices = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await getInvoices(req.userId!);
    res.status(200).json({ invoices: data });
  },
);

export const invoiceDetail = asyncHandler(
  async (req: Request, res: Response) => {
    const invoice = await getInvoiceDetail(req.params.id as string, req.userId!);
    res.status(200).json({ invoice });
  },
);

export const invoiceDownload = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await downloadInvoice(req.params.id as string, req.userId!);
    res.status(200).json(result);
  },
);

export const setPaperless = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await togglePaperless(req.userId!, req.body.enrolled);
    res.status(200).json(result);
  },
);
