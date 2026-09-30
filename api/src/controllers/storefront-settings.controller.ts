import { Request, Response } from 'express';

import {
  getStorefrontSettings,
  updateStorefrontSettings,
} from '../services/storefront-settings.service';

import {
  storefrontSettingsUpdateValidator,
} from '../validators/storefront-settings.validator';

/*
 * ============================================================
 * PUBLIC — GET STOREFRONT SETTINGS
 * ============================================================
 */

export const getStorefrontSettingsController = async (
  _req: Request,
  res: Response,
) => {
  const settings = await getStorefrontSettings();

  return res.status(200).json({
    success: true,
    data: settings,
  });
};

/*
 * ============================================================
 * ADMIN — GET STOREFRONT SETTINGS
 * ============================================================
 */

export const getAdminStorefrontSettingsController = async (
  _req: Request,
  res: Response,
) => {
  const settings = await getStorefrontSettings();

  return res.status(200).json({
    success: true,
    data: settings,
  });
};

/*
 * ============================================================
 * ADMIN — UPDATE STOREFRONT SETTINGS
 * ============================================================
 */

export const updateStorefrontSettingsController = async (
  req: Request,
  res: Response,
) => {
  const parsed =
    storefrontSettingsUpdateValidator.safeParse(
      req.body,
    );

  /*
   * ----------------------------------------------------------
   * VALIDATION
   * ----------------------------------------------------------
   */

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid storefront settings',
      errors: parsed.error.flatten(),
    });
  }

  /*
   * ----------------------------------------------------------
   * UPDATE
   * ----------------------------------------------------------
   */

  try {
    const settings =
      await updateStorefrontSettings(parsed.data);

    return res.status(200).json({
      success: true,
      message:
        'Storefront settings updated successfully',
      data: settings,
    });
  } catch (error) {
    /*
     * --------------------------------------------------------
     * NOT FOUND
     * --------------------------------------------------------
     */

    if (
      error instanceof Error &&
      error.message ===
        'STOREFRONT_SETTINGS_NOT_FOUND'
    ) {
      return res.status(404).json({
        success: false,
        message:
          'Storefront settings not found',
      });
    }

    throw error;
  }
};