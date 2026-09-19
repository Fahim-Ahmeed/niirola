import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/*                              Common Schemas                                */
/* -------------------------------------------------------------------------- */

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');

/* -------------------------------------------------------------------------- */
/*                           Location Query Schemas                           */
/* -------------------------------------------------------------------------- */

/**
 * Get districts by division.
 */
export const getDistrictsQuerySchema = z.object({
  divisionId: objectIdSchema,
});

/**
 * Get all customer-selectable locations by district.
 *
 * The service returns both:
 *
 * - UPAZILA
 * - THANA
 *
 * Customer UI can present them as two selectable
 * location types:
 *
 * - Upazila
 * - Thana
 */
export const getDistrictLocationsQuerySchema = z.object({
  districtId: objectIdSchema,
});

/**
 * Get upazilas by district.
 *
 * Only records with type=UPAZILA are returned by the service.
 */
export const getUpazilasQuerySchema = z.object({
  districtId: objectIdSchema,
});

/**
 * Get thanas by district.
 *
 * Only records with type=THANA are returned by the service.
 */
export const getThanasQuerySchema = z.object({
  districtId: objectIdSchema,
});

/**
 * Get areas by parent location.
 *
 * The parent location can be either:
 *
 * - UPAZILA
 * - THANA
 *
 * The service validates the actual parent location type
 * and returns only active Areas belonging to it.
 */
export const getAreasQuerySchema = z.object({
  parentLocationId: objectIdSchema,
});

/* -------------------------------------------------------------------------- */
/*                              ID Param Schema                               */
/* -------------------------------------------------------------------------- */

export const locationIdParamSchema = z.object({
  id: objectIdSchema,
});

/* -------------------------------------------------------------------------- */
/*                               Type Exports                                 */
/* -------------------------------------------------------------------------- */

export type GetDistrictsQueryInput = z.infer<typeof getDistrictsQuerySchema>;

export type GetDistrictLocationsQueryInput = z.infer<typeof getDistrictLocationsQuerySchema>;

export type GetUpazilasQueryInput = z.infer<typeof getUpazilasQuerySchema>;

export type GetThanasQueryInput = z.infer<typeof getThanasQuerySchema>;

export type GetAreasQueryInput = z.infer<typeof getAreasQuerySchema>;
