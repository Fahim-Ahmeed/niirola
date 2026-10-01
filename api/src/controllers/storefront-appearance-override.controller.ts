import { Request, Response } from 'express';

import {
  getAppearanceOverride,
  upsertAppearanceOverride,
  updateAppearanceOverride,
  deleteAppearanceOverride,
  searchAppearanceTargets,
} from '../services/storefront-appearance-override.service';

import {
  storefrontAppearanceOverrideCreateValidator,
  storefrontAppearanceOverrideUpdateValidator,
  storefrontAppearanceOverrideParamsValidator,
  storefrontAppearanceOverrideSearchValidator,
} from '../validators/storefront-appearance-override.validator';

/*
 * ============================================================
 * GET ONE
 * ============================================================
 */

export const getAppearanceOverrideController =
  async (
    req: Request,
    res: Response,
  ) => {
    const parsed =
      storefrontAppearanceOverrideParamsValidator.safeParse(
        req.params,
      );

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message:
          'Invalid appearance override parameters',
        errors: parsed.error.flatten(),
      });
    }

    const {
      targetType,
      targetId,
    } = parsed.data;

    const override =
      await getAppearanceOverride(
        targetType,
        targetId,
      );

    return res.status(200).json({
      success: true,
      data: override,
    });
  };

/*
 * ============================================================
 * CREATE / UPSERT
 * ============================================================
 */

export const upsertAppearanceOverrideController =
  async (
    req: Request,
    res: Response,
  ) => {
    const parsed =
      storefrontAppearanceOverrideCreateValidator.safeParse(
        req.body,
      );

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message:
          'Invalid appearance override data',
        errors: parsed.error.flatten(),
      });
    }

    try {
      const override =
        await upsertAppearanceOverride(
          parsed.data,
        );

      return res.status(200).json({
        success: true,
        message:
          'Appearance override saved successfully',
        data: override,
      });
    } catch (error) {
      return handleAppearanceOverrideError(
        error,
        res,
      );
    }
  };

/*
 * ============================================================
 * UPDATE
 * ============================================================
 */

export const updateAppearanceOverrideController =
  async (
    req: Request,
    res: Response,
  ) => {
    const params =
      storefrontAppearanceOverrideParamsValidator.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message:
          'Invalid appearance override parameters',
        errors: params.error.flatten(),
      });
    }

    const body =
      storefrontAppearanceOverrideUpdateValidator.safeParse(
        req.body,
      );

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message:
          'Invalid appearance override data',
        errors: body.error.flatten(),
      });
    }

    try {
      const override =
        await updateAppearanceOverride(
          params.data.targetType,
          params.data.targetId,
          body.data,
        );

      return res.status(200).json({
        success: true,
        message:
          'Appearance override updated successfully',
        data: override,
      });
    } catch (error) {
      return handleAppearanceOverrideError(
        error,
        res,
      );
    }
  };

/*
 * ============================================================
 * DELETE / RESET
 * ============================================================
 */

export const deleteAppearanceOverrideController =
  async (
    req: Request,
    res: Response,
  ) => {
    const parsed =
      storefrontAppearanceOverrideParamsValidator.safeParse(
        req.params,
      );

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message:
          'Invalid appearance override parameters',
        errors: parsed.error.flatten(),
      });
    }

    try {
      await deleteAppearanceOverride(
        parsed.data.targetType,
        parsed.data.targetId,
      );

      return res.status(200).json({
        success: true,
        message:
          'Appearance override reset successfully',
      });
    } catch (error) {
      return handleAppearanceOverrideError(
        error,
        res,
      );
    }
  };

/*
 * ============================================================
 * SEARCH TARGETS
 * ============================================================
 */

export const searchAppearanceTargetsController =
  async (
    req: Request,
    res: Response,
  ) => {
    const parsed =
      storefrontAppearanceOverrideSearchValidator.safeParse(
        req.query,
      );

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid search parameters',
        errors: parsed.error.flatten(),
      });
    }

    try {
      const results =
        await searchAppearanceTargets(
          parsed.data,
        );

      return res.status(200).json({
        success: true,
        data: results,
      });
    } catch (error) {
      return handleAppearanceOverrideError(
        error,
        res,
      );
    }
  };

/*
 * ============================================================
 * ERROR HANDLER
 * ============================================================
 */

const handleAppearanceOverrideError = (
  error: unknown,
  res: Response,
) => {
  if (!(error instanceof Error)) {
    throw error;
  }

  switch (error.message) {
    /*
     * ========================================================
     * TARGET VALIDATION
     * ========================================================
     */

    case 'INVALID_TARGET_ID':
      return res.status(400).json({
        success: false,
        message: 'Invalid target ID',
      });

    case 'INVALID_TARGET_TYPE':
      return res.status(400).json({
        success: false,
        message: 'Invalid target type',
      });

    /*
     * ========================================================
     * TARGET NOT FOUND
     * ========================================================
     */

    case 'PRODUCT_NOT_FOUND':
    case 'BANNER_NOT_FOUND':
    case 'BUNDLE_NOT_FOUND':
    case 'CATEGORY_NOT_FOUND':
    case 'BRAND_NOT_FOUND':
      return res.status(404).json({
        success: false,
        message: 'Target entity not found',
      });

    /*
     * ========================================================
     * STYLE VALIDATION
     * ========================================================
     */

    case 'STYLES_REQUIRED':
      return res.status(400).json({
        success: false,
        message:
          'Style configuration is required',
      });

    case 'PRODUCT_STYLES_REQUIRED':
      return res.status(400).json({
        success: false,
        message:
          'Product style configuration is required',
      });

    case 'BANNER_STYLES_REQUIRED':
      return res.status(400).json({
        success: false,
        message:
          'Banner style configuration is required',
      });

    case 'BUNDLE_STYLES_REQUIRED':
      return res.status(400).json({
        success: false,
        message:
          'Bundle style configuration is required',
      });

    case 'CATEGORY_STYLES_REQUIRED':
      return res.status(400).json({
        success: false,
        message:
          'Category style configuration is required',
      });

    case 'BRAND_STYLES_REQUIRED':
      return res.status(400).json({
        success: false,
        message:
          'Brand style configuration is required',
      });

    case 'INVALID_PRODUCT_STYLE_BRANCH':
    case 'INVALID_BANNER_STYLE_BRANCH':
    case 'INVALID_BUNDLE_STYLE_BRANCH':
    case 'INVALID_CATEGORY_STYLE_BRANCH':
    case 'INVALID_BRAND_STYLE_BRANCH':
      return res.status(400).json({
        success: false,
        message:
          'Style configuration does not match target type',
      });

    /*
     * ========================================================
     * UPDATE
     * ========================================================
     */

    case 'NO_UPDATE_DATA':
      return res.status(400).json({
        success: false,
        message:
          'No update data provided',
      });

    /*
     * ========================================================
     * OVERRIDE NOT FOUND
     * ========================================================
     */

    case 'APPEARANCE_OVERRIDE_NOT_FOUND':
      return res.status(404).json({
        success: false,
        message:
          'Appearance override not found',
      });

    /*
     * ========================================================
     * FALLBACK
     * ========================================================
     */

    default:
      throw error;
  }
};