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
 * Get upazilas by district.
 */
export const getUpazilasQuerySchema = z.object({
  districtId: objectIdSchema,
});

/**
 * Get areas by upazila.
 */
export const getAreasQuerySchema = z.object({
  upazilaId: objectIdSchema,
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

export type GetUpazilasQueryInput = z.infer<typeof getUpazilasQuerySchema>;

export type GetAreasQueryInput = z.infer<typeof getAreasQuerySchema>;
