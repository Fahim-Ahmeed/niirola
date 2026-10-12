import { Response } from 'express';
import { refundOrderPayment } from '../services/payment-refund.service';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

import adminPaymentService from '../services/admin-payment.service';

import type {
  AdminPaymentGateway,
  AdminPaymentSortBy,
  AdminPaymentSortOrder,
  AdminPaymentStatus,
  AdminPaymentType,
} from '../types/admin-payment.types';

export const getAdminPaymentsController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const page = Math.max(Number(req.query.page) || 1, 1);

  const limit = Math.min(
    Math.max(Number(req.query.limit) || 20, 1),
    100,
  );

  const search =
    typeof req.query.search === 'string'
      ? req.query.search.trim()
      : undefined;

  const status =
    typeof req.query.status === 'string'
      ? (req.query.status as AdminPaymentStatus)
      : undefined;

  const paymentType =
    typeof req.query.paymentType === 'string'
      ? (req.query.paymentType as AdminPaymentType)
      : undefined;

  const gateway =
    typeof req.query.gateway === 'string'
      ? (req.query.gateway as AdminPaymentGateway)
      : undefined;

  const dateFrom =
    typeof req.query.dateFrom === 'string'
      ? req.query.dateFrom
      : undefined;

  const dateTo =
    typeof req.query.dateTo === 'string'
      ? req.query.dateTo
      : undefined;

  const minAmount =
    typeof req.query.minAmount === 'string'
      ? Number(req.query.minAmount)
      : undefined;

  const maxAmount =
    typeof req.query.maxAmount === 'string'
      ? Number(req.query.maxAmount)
      : undefined;

  const sortBy =
    typeof req.query.sortBy === 'string'
      ? (req.query.sortBy as AdminPaymentSortBy)
      : 'createdAt';

  const sortOrder =
    typeof req.query.sortOrder === 'string'
      ? (req.query.sortOrder as AdminPaymentSortOrder)
      : 'desc';

  if (
    minAmount !== undefined &&
    (!Number.isFinite(minAmount) || minAmount < 0)
  ) {
    throw new Error('INVALID_MIN_AMOUNT');
  }

  if (
    maxAmount !== undefined &&
    (!Number.isFinite(maxAmount) || maxAmount < 0)
  ) {
    throw new Error('INVALID_MAX_AMOUNT');
  }

  if (
    minAmount !== undefined &&
    maxAmount !== undefined &&
    minAmount > maxAmount
  ) {
    throw new Error('INVALID_AMOUNT_RANGE');
  }

  const result = await adminPaymentService.getPayments({
    page,
    limit,
    search,
    status,
    paymentType,
    gateway,
    dateFrom,
    dateTo,
    minAmount,
    maxAmount,
    sortBy,
    sortOrder,
  });

  return res.status(200).json({
    success: true,
    data: result,
  });
};

export const getAdminPaymentController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  

  const paymentId = Array.isArray(req.params.paymentId)
  ? req.params.paymentId[0]
  : req.params.paymentId;

const payment =
  await adminPaymentService.getPaymentById(paymentId);

  return res.status(200).json({
    success: true,
    data: payment,
  });
};
export const refundOrderPaymentController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const orderId = Array.isArray(req.params.orderId)
    ? req.params.orderId[0]
    : req.params.orderId;

  const result = await refundOrderPayment({
    orderId,
    adminUserId: String(req.user!.userId),
    note: req.body?.note,
    resolution: req.body?.resolution,
  });

  return res.status(200).json({
    success: true,
    message: result.alreadyRefunded
      ? 'Payment was already refunded'
      : result.refundStatus === 'refunded'
        ? 'Payment refunded successfully'
        : 'Refund request submitted',
    data: result,
  });
};