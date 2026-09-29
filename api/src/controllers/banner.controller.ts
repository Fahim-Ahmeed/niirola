import { Request, Response } from 'express';

import {
  createBanner,
  getBanners,
  getBannerBySlug,
  getBannerById,
  getAdminBanners,
  getAdminBannerById,
  updateBanner,
  activateBanner,
  deactivateBanner,
  deleteBanner,
} from '../services/banner.service';

import {
  createBannerValidator,
  updateBannerValidator,
  bannerQueryValidator,
} from '../validators/banner.validators';

import {
  BANNER_PLACEMENTS,
  type BannerPlacement,
} from '../models/banner.model';

/**
 * ============================================================
 * COMMON HELPERS
 * ============================================================
 */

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
const getPlacementParam = (
  req: Request,
): BannerPlacement | undefined => {
  const { placement } = req.query;

  if (typeof placement !== 'string') {
    return undefined;
  }

  if (
    !BANNER_PLACEMENTS.includes(
      placement as BannerPlacement,
    )
  ) {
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
    'issues' in error &&
    error.name === 'ZodError'
  );
};

/**
 * ============================================================
 * CREATE BANNER
 * ============================================================
 */

export const createBannerController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const data = createBannerValidator.parse(
      req.body,
    );

    const banner = await createBanner(data);

    res.status(201).json({
      success: true,
      message: 'Banner created successfully',
      data: banner,
    });
  } catch (error: unknown) {
    /*
     * Zod validation
     */
    if (isZodError(error)) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.issues,
      });
      return;
    }

    const message = getErrorMessage(error);

    /*
     * Media validation
     */
    if (message === 'INVALID_MEDIA_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid media ID',
      });
      return;
    }

    if (message === 'INVALID_BANNER_MEDIA') {
      res.status(400).json({
        success: false,
        message:
          'Media must belong to the banners folder and be an image',
      });
      return;
    }

    /*
     * Placement validation
     */
    if (message === 'INVALID_BANNER_PLACEMENT') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner placement',
      });
      return;
    }

    if (
      message === 'BANNER_PLACEMENT_CATEGORY_REQUIRED'
    ) {
      res.status(400).json({
        success: false,
        message:
          'Category is required for category placement',
      });
      return;
    }

    /*
     * CTA validation
     */
    if (message === 'INVALID_BANNER_LINK_TYPE') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner link type',
      });
      return;
    }

    if (message === 'BANNER_PRODUCT_REQUIRED') {
      res.status(400).json({
        success: false,
        message:
          'Product is required for product link',
      });
      return;
    }
    if (message === 'BANNER_PRODUCTS_REQUIRED') {
  res.status(400).json({
    success: false,
    message:
      'At least one product is required for products link',
  });
  return;
}

    if (message === 'BANNER_CATEGORY_REQUIRED') {
      res.status(400).json({
        success: false,
        message:
          'Category is required for category link',
      });
      return;
    }
    if (message === 'BANNER_CATEGORIES_REQUIRED') {
  res.status(400).json({
    success: false,
    message:
      'At least one category is required for categories link',
  });
  return;
}
if (message === 'BANNER_BUNDLE_REQUIRED') {
  res.status(400).json({
    success: false,
    message: 'Bundle is required for bundle link',
  });
  return;
}

if (message === 'BANNER_BUNDLES_REQUIRED') {
  res.status(400).json({
    success: false,
    message:
      'At least one bundle is required for bundles link',
  });
  return;
}
    if (message === 'BANNER_BRAND_REQUIRED') {
      res.status(400).json({
        success: false,
        message:
          'Brand is required for brand link',
      });
      return;
    }
    if (message === 'BANNER_BRANDS_REQUIRED') {
  res.status(400).json({
    success: false,
    message:
      'At least one brand is required for brands link',
  });
  return;
}

    if (message === 'BANNER_CUSTOM_URL_REQUIRED') {
      res.status(400).json({
        success: false,
        message:
          'Custom URL is required for custom link',
      });
      return;
    }

    /*
     * Reference validation
     */
    if (message === 'PRODUCT_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Product not found',
      });
      return;
    }if (message === 'PRODUCTS_NOT_FOUND') {
  res.status(404).json({
    success: false,
    message: 'One or more products were not found',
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
if (message === 'CATEGORIES_NOT_FOUND') {
  res.status(404).json({
    success: false,
    message: 'One or more categories were not found',
  });
  return;
}
if (message === 'BUNDLE_NOT_FOUND') {
  res.status(404).json({
    success: false,
    message: 'Bundle not found',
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
    if (message === 'BRANDS_NOT_FOUND') {
  res.status(404).json({
    success: false,
    message: 'One or more brands were not found',
  });
  return;
}

    /*
     * Schedule validation
     */
    if (message === 'INVALID_DATE') {
      res.status(400).json({
        success: false,
        message: 'Invalid date',
      });
      return;
    }

    if (
      message ===
      'BANNER_END_DATE_MUST_BE_AFTER_START_DATE'
    ) {
      res.status(400).json({
        success: false,
        message:
          'End date must be greater than start date',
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
 * ============================================================
 * GET ACTIVE BANNERS
 * ============================================================
 */

export const getBannersController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const placement = getPlacementParam(req);

    const banners = await getBanners(placement);

    res.status(200).json({
      success: true,
      data: banners,
    });
  } catch (error: unknown) {
    const message = getErrorMessage(error);

    if (
      message === 'INVALID_BANNER_PLACEMENT'
    ) {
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
 * ============================================================
 * GET ACTIVE BANNER BY SLUG
 * ============================================================
 */

export const getBannerBySlugController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { slug } = req.params;

    if (typeof slug !== 'string' || !slug.trim()) {
      res.status(400).json({
        success: false,
        message: 'Invalid banner slug',
      });
      return;
    }

    const banner = await getBannerBySlug(slug);

    res.status(200).json({
      success: true,
      data: banner,
    });
  } catch (error: unknown) {
    const message = getErrorMessage(error);

    if (message === 'INVALID_BANNER_SLUG') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner slug',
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
 * ============================================================
 * GET BANNER BY ID
 * ============================================================
 */

export const getBannerByIdController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const banner = await getBannerById(
      getParamId(req),
    );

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
 * ============================================================
 * GET ADMIN BANNERS
 * ============================================================
 */

export const getAdminBannersController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    /*
     * Parse and normalize query parameters through Zod.
     *
     * This prevents ParsedQs from being passed directly
     * into the service.
     */
    const query = bannerQueryValidator.parse(
      req.query,
    );

    const banners = await getAdminBanners(query);

    res.status(200).json({
      success: true,
      data: banners,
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

    if (
      message === 'INVALID_BANNER_PLACEMENT'
    ) {
      res.status(400).json({
        success: false,
        message: 'Invalid banner placement',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin banners',
    });
  }
};

/**
 * ============================================================
 * GET ADMIN BANNER BY ID
 * ============================================================
 */

export const getAdminBannerByIdController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const banner = await getAdminBannerById(
      getParamId(req),
    );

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
 * ============================================================
 * UPDATE BANNER
 * ============================================================
 */

export const updateBannerController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const data = updateBannerValidator.parse(
      req.body,
    );

    const banner = await updateBanner(
      getParamId(req),
      data,
    );

    res.status(200).json({
      success: true,
      message: 'Banner updated successfully',
      data: banner,
    });
  } catch (error: unknown) {
    /*
     * Zod validation
     */
    if (isZodError(error)) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.issues,
      });
      return;
    }

    const message = getErrorMessage(error);

    /*
     * Banner ID
     */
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

    /*
     * Media
     */
    if (message === 'INVALID_MEDIA_ID') {
      res.status(400).json({
        success: false,
        message: 'Invalid media ID',
      });
      return;
    }

    if (message === 'INVALID_BANNER_MEDIA') {
      res.status(400).json({
        success: false,
        message:
          'Media must belong to the banners folder and be an image',
      });
      return;
    }

    /*
     * Placement
     */
    if (message === 'INVALID_BANNER_PLACEMENT') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner placement',
      });
      return;
    }

    if (
      message ===
      'BANNER_PLACEMENT_CATEGORY_REQUIRED'
    ) {
      res.status(400).json({
        success: false,
        message:
          'Category is required for category placement',
      });
      return;
    }

    /*
     * CTA
     */
    if (message === 'INVALID_BANNER_LINK_TYPE') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner link type',
      });
      return;
    }

    if (message === 'BANNER_PRODUCT_REQUIRED') {
      res.status(400).json({
        success: false,
        message:
          'Product is required for product link',
      });
      return;
    }

    if (message === 'BANNER_PRODUCTS_REQUIRED') {
  res.status(400).json({
    success: false,
    message:
      'At least one product is required for products link',
  });
  return;
}
    if (message === 'BANNER_CATEGORY_REQUIRED') {
      res.status(400).json({
        success: false,
        message:
          'Category is required for category link',
      });
      return;
    }
    if (message === 'BANNER_CATEGORIES_REQUIRED') {
  res.status(400).json({
    success: false,
    message:
      'At least one category is required for categories link',
  });
  return;
}
if (message === 'BANNER_BUNDLE_REQUIRED') {
  res.status(400).json({
    success: false,
    message: 'Bundle is required for bundle link',
  });
  return;
}

if (message === 'BANNER_BUNDLES_REQUIRED') {
  res.status(400).json({
    success: false,
    message:
      'At least one bundle is required for bundles link',
  });
  return;
}
    if (message === 'BANNER_BRAND_REQUIRED') {
      res.status(400).json({
        success: false,
        message:
          'Brand is required for brand link',
      });
      return;
    }
if (message === 'BANNER_BRANDS_REQUIRED') {
  res.status(400).json({
    success: false,
    message:
      'At least one brand is required for brands link',
  });
  return;
}
    if (message === 'BANNER_CUSTOM_URL_REQUIRED') {
      res.status(400).json({
        success: false,
        message:
          'Custom URL is required for custom link',
      });
      return;
    }

    /*
     * References
     */
    if (message === 'PRODUCT_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Product not found',
      });
      return;
    }
    if (message === 'PRODUCTS_NOT_FOUND') {
  res.status(404).json({
    success: false,
    message: 'One or more products were not found',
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
if (message === 'CATEGORIES_NOT_FOUND') {
  res.status(404).json({
    success: false,
    message: 'One or more categories were not found',
  });
  return;
}
if (message === 'BUNDLE_NOT_FOUND') {
  res.status(404).json({
    success: false,
    message: 'Bundle not found',
  });
  return;
}
    if (message === 'BRAND_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Brand not found',
      });
      return;
    }if (message === 'BRANDS_NOT_FOUND') {
  res.status(404).json({
    success: false,
    message: 'One or more brands were not found',
  });
  return;
}

    /*
     * Schedule
     */
    if (message === 'INVALID_DATE') {
      res.status(400).json({
        success: false,
        message: 'Invalid date',
      });
      return;
    }

    if (
      message ===
      'BANNER_END_DATE_MUST_BE_AFTER_START_DATE'
    ) {
      res.status(400).json({
        success: false,
        message:
          'End date must be greater than start date',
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
 * ============================================================
 * DEACTIVATE BANNER
 * ============================================================
 */

export const deactivateBannerController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const banner = await deactivateBanner(
      getParamId(req),
    );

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

    if (message === 'BANNER_ALREADY_INACTIVE') {
      res.status(400).json({
        success: false,
        message: 'Banner is already inactive',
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
 * ============================================================
 * ACTIVATE BANNER
 * ============================================================
 */

export const activateBannerController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const banner = await activateBanner(
      getParamId(req),
    );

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

    if (message === 'BANNER_ALREADY_ACTIVE') {
      res.status(400).json({
        success: false,
        message: 'Banner is already active',
      });
      return;
    }

    if (message === 'INVALID_BANNER_PLACEMENT') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner placement',
      });
      return;
    }

    if (
      message ===
      'BANNER_PLACEMENT_CATEGORY_REQUIRED'
    ) {
      res.status(400).json({
        success: false,
        message:
          'Category is required for category placement',
      });
      return;
    }

    if (message === 'INVALID_BANNER_LINK_TYPE') {
      res.status(400).json({
        success: false,
        message: 'Invalid banner link type',
      });
      return;
    }

    if (message === 'BANNER_PRODUCT_REQUIRED') {
      res.status(400).json({
        success: false,
        message:
          'Product is required for product link',
      });
      return;
    }
if (message === 'BANNER_PRODUCTS_REQUIRED') {
  res.status(400).json({
    success: false,
    message:
      'At least one product is required for products link',
  });
  return;
}
    if (message === 'BANNER_CATEGORY_REQUIRED') {
      res.status(400).json({
        success: false,
        message:
          'Category is required for category link',
      });
      return;
    }
if (message === 'BANNER_CATEGORIES_REQUIRED') {
  res.status(400).json({
    success: false,
    message:
      'At least one category is required for categories link',
  });
  return;
}

if (message === 'BANNER_BUNDLE_REQUIRED') {
  res.status(400).json({
    success: false,
    message: 'Bundle is required for bundle link',
  });
  return;
}

if (message === 'BANNER_BUNDLES_REQUIRED') {
  res.status(400).json({
    success: false,
    message:
      'At least one bundle is required for bundles link',
  });
  return;
}
    if (message === 'BANNER_BRAND_REQUIRED') {
      res.status(400).json({
        success: false,
        message:
          'Brand is required for brand link',
      });
      return;
    }if (message === 'BANNER_BRANDS_REQUIRED') {
  res.status(400).json({
    success: false,
    message:
      'At least one brand is required for brands link',
  });
  return;
}

    if (message === 'BANNER_CUSTOM_URL_REQUIRED') {
      res.status(400).json({
        success: false,
        message:
          'Custom URL is required for custom link',
      });
      return;
    }

    if (message === 'PRODUCT_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Product not found',
      });
      return;
    }if (message === 'PRODUCTS_NOT_FOUND') {
  res.status(404).json({
    success: false,
    message: 'One or more products were not found',
  });
  return;
}

    if (message === 'CATEGORY_NOT_FOUND') {
      res.status(404).json({
        success: false,
        message: 'Category not found',
      });
      return;
    }if (message === 'CATEGORIES_NOT_FOUND') {
  res.status(404).json({
    success: false,
    message: 'One or more categories were not found',
  });
  return;
}
if (message === 'BUNDLE_NOT_FOUND') {
  res.status(404).json({
    success: false,
    message: 'Bundle not found',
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
if (message === 'BRANDS_NOT_FOUND') {
  res.status(404).json({
    success: false,
    message: 'One or more brands were not found',
  });
  return;
}
    if (message === 'INVALID_DATE') {
      res.status(400).json({
        success: false,
        message: 'Invalid date',
      });
      return;
    }

    if (
      message ===
      'BANNER_END_DATE_MUST_BE_AFTER_START_DATE'
    ) {
      res.status(400).json({
        success: false,
        message:
          'End date must be greater than start date',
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
 * ============================================================
 * DELETE BANNER
 * ============================================================
 */

export const deleteBannerController = async (
  req: Request,
  res: Response,
): Promise<void> => {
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
        message:
          'Banner deleted, but associated media cleanup failed',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to delete banner',
    });
  }
};