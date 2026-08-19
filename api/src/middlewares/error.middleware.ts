import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

import { sendError } from '../utils/response';

const errorStatusMap: Record<string, number> = {
  // Auth
  EMAIL_ALREADY_EXISTS: 409,
  INVALID_CREDENTIALS: 401,
  ACCOUNT_INACTIVE: 403,

  // Brand
  INVALID_BRAND_ID: 400,
  BRAND_NAME_ALREADY_EXISTS: 409,
  BRAND_SLUG_ALREADY_EXISTS: 409,
  BRAND_NOT_FOUND: 404,

  // Category
  INVALID_CATEGORY_ID: 400,
  CATEGORY_NAME_ALREADY_EXISTS: 409,
  CATEGORY_SLUG_ALREADY_EXISTS: 409,
  CATEGORY_NOT_FOUND: 404,

  // Product
  INVALID_PRODUCT_ID: 400,
  PRODUCT_SLUG_ALREADY_EXISTS: 409,
  PRODUCT_NOT_FOUND: 404,

  // Product Variant
  INVALID_PRODUCT_VARIANT_ID: 400,
  PRODUCT_VARIANT_SKU_ALREADY_EXISTS: 409,
  PRODUCT_VARIANT_NOT_FOUND: 404,
  PRODUCT_NOT_FOUND_FOR_VARIANT: 404,
  DISCOUNT_PRICE_CANNOT_BE_GREATER_THAN_PRICE: 400,

  //Cart
  INVALID_USER_ID: 400,
  CART_NOT_FOUND: 404,
  CART_ITEM_NOT_FOUND: 404,
  INSUFFICIENT_STOCK: 400,

  // Wishlist
  WISHLIST_NOT_FOUND: 404,
  WISHLIST_PRODUCT_NOT_FOUND: 404,

  // Address
  INVALID_ADDRESS_ID: 400,
  ADDRESS_NOT_FOUND: 404,
  DEFAULT_ADDRESS_REQUIRED: 400,

  // Shipping
  INVALID_SHIPPING_ZONE_ID: 400,
  SHIPPING_ZONE_ALREADY_EXISTS: 409,
  SHIPPING_ZONE_NOT_FOUND: 404,
  INVALID_INSIDE_DHAKA_LOCATION: 400,
  SHIPPING_AREAS_REQUIRED: 400,
  INVALID_OUTSIDE_DHAKA_LOCATION: 400,
  SHIPPING_AREA_ALREADY_EXISTS: 409,
  SHIPPING_AREA_NOT_FOUND: 404,
  AREA_MANAGEMENT_ONLY_FOR_INSIDE_DHAKA: 400,
};

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);

  // Zod validation error
  if (err instanceof ZodError) {
    const firstError = err.issues[0];

    return sendError(res, firstError.message, 400);
  }

  const statusCode = errorStatusMap[err.message] ?? 500;
  const message = statusCode === 500 ? 'Internal Server Error' : err.message;

  return sendError(res, message, statusCode);
};
