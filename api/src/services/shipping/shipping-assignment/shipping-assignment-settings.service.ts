import {
  ShippingAssignment,
  type ShippingAssignmentMode,
} from '../../../models/shipping-assignment.model';

import type { UpdateShippingAssignmentInput } from '../../../validators/shipping-assignment.validators';

const DEFAULT_SHIPPING_ASSIGNMENT_MODE: ShippingAssignmentMode = 'MANUAL';

/**
 * Get the current global shipping assignment settings.
 *
 * The system uses a single global settings document.
 * If no document exists yet, create one with the safe
 * default mode: MANUAL.
 */
export const getShippingAssignmentSettings = async () => {
  let settings = await ShippingAssignment.findOne();

  if (!settings) {
    settings = await ShippingAssignment.create({
      mode: DEFAULT_SHIPPING_ASSIGNMENT_MODE,
    });
  }

  return settings;
};

/**
 * Update the global shipping assignment mode.
 */
export const updateShippingAssignmentSettings = async (data: UpdateShippingAssignmentInput) => {
  const settings = await ShippingAssignment.findOneAndUpdate(
    {},
    {
      $set: {
        mode: data.mode,
      },
    },
    {
      returnDocument: 'after',
      upsert: true,
      setDefaultsOnInsert: true,
      runValidators: true,
    },
  );

  if (!settings) {
    throw new Error('SHIPPING_ASSIGNMENT_SETTINGS_UPDATE_FAILED');
  }

  return settings;
};

/**
 * Check whether automatic shipping assignment is enabled.
 */
export const isAutomaticShippingAssignmentEnabled = async (): Promise<boolean> => {
  const settings = await getShippingAssignmentSettings();

  return settings.mode === 'AUTO';
};
