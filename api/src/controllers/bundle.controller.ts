import { Request, Response } from 'express';

import {
  createBundle,
  getAllBundles,
  getCustomerBundles,
  getBundleById,
  getBundleBySlug,
  updateBundle,
  publishBundle,
  deactivateBundle,
  reactivateBundle,
  deleteBundle,
  getBundleAvailability,
  getCustomerBundleById,
  getCustomerBundleBySlug,
} from '../services/bundle.service';

import type { BundleStatus } from '../validators/bundle.validators';

/*
 * ============================================================
 * PARAM TYPES
 * ============================================================
 */

type BundleIdParams = {
  id: string;
};

type BundleSlugParams = {
  slug: string;
};

/*
 * ============================================================
 * CREATE BUNDLE
 * ============================================================
 */

export const createBundleController = async (
  req: Request,
  res: Response,
) => {
  const bundle = await createBundle(req.body);

  res.status(201).json({
    success: true,
    message: 'Bundle created successfully',
    data: bundle,
  });
};

/*
 * ============================================================
 * ADMIN - GET ALL BUNDLES
 * ============================================================
 */

export const getAllBundlesController = async (
  req: Request,
  res: Response,
) => {
  const page =
    typeof req.query.page === 'string'
      ? Number(req.query.page)
      : undefined;

  const limit =
    typeof req.query.limit === 'string'
      ? Number(req.query.limit)
      : undefined;

  const status =
    typeof req.query.status === 'string'
      ? (req.query.status as BundleStatus)
      : undefined;

  const search =
    typeof req.query.search === 'string'
      ? req.query.search
      : undefined;

  const result = await getAllBundles({
    page,
    limit,
    status,
    search,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
};

/*
 * ============================================================
 * ADMIN - GET BUNDLE BY ID
 * ============================================================
 *
 * Admin can access:
 * - draft
 * - active
 * - inactive
 *
 * This must NOT use customer visibility validation.
 */

export const getBundleByIdController = async (
  req: Request<BundleIdParams>,
  res: Response,
) => {
  const bundle = await getBundleById(req.params.id);

  res.status(200).json({
    success: true,
    data: bundle,
  });
};

/*
 * ============================================================
 * ADMIN - UPDATE BUNDLE
 * ============================================================
 */

export const updateBundleController = async (
  req: Request<BundleIdParams>,
  res: Response,
) => {
  const bundle = await updateBundle(
    req.params.id,
    req.body,
  );

  res.status(200).json({
    success: true,
    message: 'Bundle updated successfully',
    data: bundle,
  });
};

/*
 * ============================================================
 * ADMIN - PUBLISH BUNDLE
 * ============================================================
 */

export const publishBundleController = async (
  req: Request<BundleIdParams>,
  res: Response,
) => {
  const bundle = await publishBundle(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Bundle published successfully',
    data: bundle,
  });
};

/*
 * ============================================================
 * ADMIN - DEACTIVATE BUNDLE
 * ============================================================
 */

export const deactivateBundleController = async (
  req: Request<BundleIdParams>,
  res: Response,
) => {
  const bundle = await deactivateBundle(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Bundle deactivated successfully',
    data: bundle,
  });
};

/*
 * ============================================================
 * ADMIN - REACTIVATE BUNDLE
 * ============================================================
 */

export const reactivateBundleController = async (
  req: Request<BundleIdParams>,
  res: Response,
) => {
  const bundle = await reactivateBundle(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Bundle reactivated successfully',
    data: bundle,
  });
};

/*
 * ============================================================
 * ADMIN - DELETE BUNDLE
 * ============================================================
 */

export const deleteBundleController = async (
  req: Request<BundleIdParams>,
  res: Response,
) => {
  const bundle = await deleteBundle(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Bundle deleted successfully',
    data: bundle,
  });
};

/*
 * ============================================================
 * ADMIN - GET BUNDLE AVAILABILITY
 * ============================================================
 */

export const getBundleAvailabilityController = async (
  req: Request<BundleIdParams>,
  res: Response,
) => {
  const availability = await getBundleAvailability(
    req.params.id,
  );

  res.status(200).json({
    success: true,
    data: availability,
  });
};

/*
 * ============================================================
 * CUSTOMER - GET BUNDLES
 * ============================================================
 */

export const getCustomerBundlesController = async (
  req: Request,
  res: Response,
) => {
  const page =
    typeof req.query.page === 'string'
      ? Number(req.query.page)
      : undefined;

  const limit =
    typeof req.query.limit === 'string'
      ? Number(req.query.limit)
      : undefined;

  const search =
    typeof req.query.search === 'string'
      ? req.query.search
      : undefined;

  const result = await getCustomerBundles({
    page,
    limit,
    search,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
};

/*
 * ============================================================
 * CUSTOMER - GET BUNDLE BY ID
 * ============================================================
 */

export const getCustomerBundleByIdController = async (
  req: Request<BundleIdParams>,
  res: Response,
) => {
  const bundle = await getCustomerBundleById(
    req.params.id,
  );

  res.status(200).json({
    success: true,
    data: bundle,
  });
};

/*
 * ============================================================
 * CUSTOMER - GET BUNDLE BY SLUG
 * ============================================================
 */

export const getCustomerBundleBySlugController = async (
  req: Request<BundleSlugParams>,
  res: Response,
) => {
  const bundle = await getCustomerBundleBySlug(
    req.params.slug,
  );

  res.status(200).json({
    success: true,
    data: bundle,
  });
};

/*
 * ============================================================
 * ADMIN/INTERNAL - GET BUNDLE BY SLUG
 * ============================================================
 *
 * Kept available from the service layer if needed.
 */

export const getBundleBySlugController = async (
  req: Request<BundleSlugParams>,
  res: Response,
) => {
  const bundle = await getBundleBySlug(
    req.params.slug,
  );

  res.status(200).json({
    success: true,
    data: bundle,
  });
};