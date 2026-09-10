import { Request, Response } from 'express';

import {
  createBanner,
  getBanners,
  getBannerById,
  getAdminBanners,
  getAdminBannerById,
  updateBanner,
  activateBanner,
  deactivateBanner,
  deleteBanner,
} from '../services/banner.service';

import { createBannerValidator, updateBannerValidator } from '../validators/banner.validators';

import { BANNER_PLACEMENTS, type BannerPlacement } from '../models/banner.model';

/**
 * Safely get banner ID from route params.
 */
const getParamId = (req: Request): string => {
  const { id } = req.params;

  if (typeof id !== 'string') {
    throw new Error('INVALID_BANNER_ID');
  }

  return id;
};

/**
 * Safely get banner placement from query params.
 */
const getPlacementParam = (req: Request): BannerPlacement | undefined => {
  const { placement } = req.query;

  if (typeof placement !== 'string') {
    return undefined;
  }

  if (!BANNER_PLACEMENTS.includes(placement as BannerPlacement)) {
    throw new Error('INVALID_BANNER_PLACEMENT');
  }

  return placement as BannerPlacement;
};

/**
 * Safely get an error message.
 */
const getErrorMessage = (error: unknown): string => {
  return error instanceof Error ? error.message : '';
};

/**
 * Safely check for Zod validation errors.
 */
const isZodError = (
  error: unknown,
): error is {
  name: 'ZodError';
  issues: unknown;
} => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    error.name === 'ZodError' &&
    'issues' in error
  );
};

/**
 * Create banner
 */
export const createBannerController = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = createBannerValidator.parse(req.body);

    const banner = await createBanner(data);

    res.status(201).json({
      success: true,
      message: 'Banner created successfully',
      data: banner,
    });
  } catch (error: unknown) {
    if (isZodError(error)) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.issues,
      });
      return;
    }

    const message = getErrorMessage(error);

    if (message === 'MEDIA_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Banner media not found',
      });
      return;
    }

    if (message === 'INVALID_MEDIA_FOLDER') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner media folder',
      });
      return;
    }

    if (message === 'INVALID_MEDIA_TYPE') {
      res.status(400).json({
        success: false,
        message: 'Banner media must be an image',
      });
      return;
    }

    if (message === 'PRODUCT_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Product not found',
      });
      return;
    }

    if (message === 'CATEGORY_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Category not found',
      });
      return;
    }

    if (message === 'BRAND_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Brand not found',
      });
      return;
    }

    if (message === 'INVALID_PRODUCT_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
      return;
    }

    if (message === 'INVALID_CATEGORY_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid category ID',
      });
      return;
    }

    if (message === 'INVALID_BRAND_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid brand ID',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create banner',
    });
  }
};

/**
 * Get active banners
 */
export const getBannersController = async (req: Request, res: Response): Promise<void> => {
  try {
    const placement = getPlacementParam(req);

    const banners = await getBanners(placement);

    res.status(200).json({
      success: true,
      data: banners,
    });
  } catch (error: unknown) {
    const message = getErrorMessage(error);

    if (message === 'INVALID_BANNER_PLACEMENT') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner placement',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to fetch banners',
    });
  }
};

/**
 * Get banner by ID
 */
export const getBannerByIdController = async (req: Request, res: Response): Promise<void> => {
  try {
    const banner = await getBannerById(getParamId(req));

    res.status(200).json({
      success: true,
      data: banner,
    });
  } catch (error: unknown) {
    const message = getErrorMessage(error);

    if (message === 'INVALID_BANNER_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner ID',
      });
      return;
    }

    if (message === 'BANNER_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Banner not found',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to fetch banner',
    });
  }
};

/**
 * Get admin banners
 */
export const getAdminBannersController = async (req: Request, res: Response): Promise<void> => {
  try {
    const banners = await getAdminBanners(req.query);

    res.status(200).json({
      success: true,
      data: banners,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin banners',
    });
  }
};

/**
 * Get admin banner by ID
 */
export const getAdminBannerByIdController = async (req: Request, res: Response): Promise<void> => {
  try {
    const banner = await getAdminBannerById(getParamId(req));

    res.status(200).json({
      success: true,
      data: banner,
    });
  } catch (error: unknown) {
    const message = getErrorMessage(error);

    if (message === 'INVALID_BANNER_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner ID',
      });
      return;
    }

    if (message === 'BANNER_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Banner not found',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to fetch banner',
    });
  }
};

/**
 * Update banner
 */
export const updateBannerController = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = updateBannerValidator.parse(req.body);

    const banner = await updateBanner(getParamId(req), data);

    res.status(200).json({
      success: true,
      message: 'Banner updated successfully',
      data: banner,
    });
  } catch (error: unknown) {
    if (isZodError(error)) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.issues,
      });
      return;
    }

    const message = getErrorMessage(error);

    if (message === 'INVALID_BANNER_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner ID',
      });
      return;
    }

    if (message === 'BANNER_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Banner not found',
      });
      return;
    }

    if (message === 'MEDIA_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Banner media not found',
      });
      return;
    }

    if (message === 'INVALID_MEDIA_FOLDER') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner media folder',
      });
      return;
    }

    if (message === 'INVALID_MEDIA_TYPE') {
      res.status(400).json({
        success: false,
        message: 'Banner media must be an image',
      });
      return;
    }

    if (message === 'PRODUCT_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Product not found',
      });
      return;
    }

    if (message === 'CATEGORY_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Category not found',
      });
      return;
    }

    if (message === 'BRAND_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Brand not found',
      });
      return;
    }

    if (message === 'INVALID_PRODUCT_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
      return;
    }

    if (message === 'INVALID_CATEGORY_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid category ID',
      });
      return;
    }

    if (message === 'INVALID_BRAND_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid brand ID',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update banner',
    });
  }
};

/**
 * Deactivate banner
 */
export const deactivateBannerController = async (req: Request, res: Response): Promise<void> => {
  try {
    const banner = await deactivateBanner(getParamId(req));

    res.status(200).json({
      success: true,
      message: 'Banner deactivated successfully',
      data: banner,
    });
  } catch (error: unknown) {
    const message = getErrorMessage(error);

    if (message === 'INVALID_BANNER_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner ID',
      });
      return;
    }

    if (message === 'BANNER_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Banner not found',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to deactivate banner',
    });
  }
};

/**
 * Activate banner
 */
export const activateBannerController = async (req: Request, res: Response): Promise<void> => {
  try {
    const banner = await activateBanner(getParamId(req));

    res.status(200).json({
      success: true,
      message: 'Banner activated successfully',
      data: banner,
    });
  } catch (error: unknown) {
    const message = getErrorMessage(error);

    if (message === 'INVALID_BANNER_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner ID',
      });
      return;
    }

    if (message === 'BANNER_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Banner not found',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to activate banner',
    });
  }
};

/**
 * Delete banner
 */
export const deleteBannerController = async (req: Request, res: Response): Promise<void> => {
  try {
    await deleteBanner(getParamId(req));

    res.status(200).json({
      success: true,
      message: 'Banner deleted successfully',
    });
  } catch (error: unknown) {
    const message = getErrorMessage(error);

    if (message === 'INVALID_BANNER_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner ID',
      });
      return;
    }

    if (message === 'BANNER_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Banner not found',
      });
      return;
    }

    if (message === 'MEDIA_DELETE_FAILED') {
      res.status(500).json({
        success: false,
        message: 'Banner deleted, but associated media cleanup failed',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to delete banner',
    });
  }
};
