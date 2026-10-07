import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import multer from 'multer';

import { sendError } from '../utils/response';

const errorStatusMap: Record<string, number> = {
  // ============================================================
  // Auth
  // ============================================================
  EMAIL_ALREADY_EXISTS: 409,
  INVALID_CREDENTIALS: 401,
  ACCOUNT_INACTIVE: 403,

  // ============================================================
  // Brand
  // ============================================================
  INVALID_BRAND_ID: 400,
  BRAND_NAME_ALREADY_EXISTS: 409,
  BRAND_SLUG_ALREADY_EXISTS: 409,
  BRAND_NOT_FOUND: 404,

  // ============================================================
  // Category
  // ============================================================
  INVALID_CATEGORY_ID: 400,
  CATEGORY_NAME_ALREADY_EXISTS: 409,
  CATEGORY_SLUG_ALREADY_EXISTS: 409,
  CATEGORY_NOT_FOUND: 404,
  MEDIA_NOT_ALLOWED_FOR_CATEGORY: 400,
  CATEGORY_HAS_ACTIVE_PRODUCTS: 409,

  // ============================================================
  // Product
  // ============================================================
  INVALID_PRODUCT_ID: 400,
  PRODUCT_SLUG_ALREADY_EXISTS: 409,
  PRODUCT_NOT_FOUND: 404,
  PRODUCT_DRAFT_NOT_FOUND: 404,
  PRODUCT_DRAFT_INCOMPLETE: 400,
  PRODUCT_VARIANT_REQUIRED: 400,
  PRODUCT_HAS_ACTIVE_VARIANTS: 409,
  // ============================================================
  // Product Variant
  // ============================================================
  INVALID_PRODUCT_VARIANT_ID: 400,
  PRODUCT_VARIANT_SKU_ALREADY_EXISTS: 409,
  PRODUCT_VARIANT_NOT_FOUND: 404,
  PRODUCT_NOT_FOUND_FOR_VARIANT: 404,
  PRODUCT_VARIANT_LAST_ACTIVE_CANNOT_BE_DEACTIVATED: 400,
  DISCOUNT_PRICE_CANNOT_BE_GREATER_THAN_PRICE: 400,
  BUYING_PRICE_CANNOT_BE_GREATER_THAN_PRICE: 400,

  // ============================================================
  // Cart
  // ============================================================
  INVALID_USER_ID: 400,
  CART_NOT_FOUND: 404,
  CART_ITEM_NOT_FOUND: 404,
  INSUFFICIENT_STOCK: 409,

  // ============================================================
  // Wishlist
  // ============================================================
  WISHLIST_NOT_FOUND: 404,
  WISHLIST_PRODUCT_NOT_FOUND: 404,

  // ============================================================
  // Address
  // ============================================================
  INVALID_ADDRESS_ID: 400,
  ADDRESS_NOT_FOUND: 404,
  DEFAULT_ADDRESS_REQUIRED: 400,

  // Location hierarchy validation
  AREA_REQUIRED_FOR_UPAZILA: 400,
  AREA_NOT_ALLOWED_FOR_THANA: 400,
  AREA_NOT_FOUND: 404,
  PARENT_LOCATION_NOT_FOUND: 404,
  INVALID_AREA_PARENT_LOCATION_TYPE: 400,
  PARENT_DISTRICT_INACTIVE: 400,
  PARENT_DIVISION_INACTIVE: 400,

  // ============================================================
  // Shipping
  // ============================================================
  INVALID_SHIPPING_ZONE_ID: 400,
  SHIPPING_ZONE_ALREADY_EXISTS: 409,
  SHIPPING_ZONE_NOT_FOUND: 404,
  INVALID_INSIDE_DHAKA_LOCATION: 400,
  SHIPPING_AREAS_REQUIRED: 400,
  INVALID_OUTSIDE_DHAKA_LOCATION: 400,
  SHIPPING_AREA_ALREADY_EXISTS: 409,
  SHIPPING_AREA_NOT_FOUND: 404,
  AREA_MANAGEMENT_ONLY_FOR_INSIDE_DHAKA: 400,

  // ============================================================
  // Checkout
  // ============================================================
  CART_EMPTY: 400,

 // ============================================================
// Order
// ============================================================
INVALID_ORDER_ID: 400,
ORDER_NOT_FOUND: 404,
ORDER_NOT_PAYABLE: 409,
ORDER_NOT_BELONG_TO_USER: 403,
ORDER_ALREADY_PAID: 409,
ORDER_NOT_CANCELLABLE: 409,
ORDER_NOT_CONFIRMABLE: 409,
USE_ORDER_CONFIRMATION_FLOW: 409,
ORDER_STATUS_MANAGED_BY_SHIPMENT: 409,
ORDER_HAS_ACTIVE_SHIPMENT: 409,
INVALID_ORDER_STATUS: 400,
INVALID_ORDER_STATUS_TRANSITION: 409,
DELIVERY_CARRIER_REQUIRED: 400,
TRACKING_NUMBER_REQUIRED: 400,

  // ============================================================
  // Payment
  // ============================================================
  INVALID_PAYMENT_ID: 400,
  PAYMENT_NOT_FOUND: 404,
  PAYMENT_ALREADY_COMPLETED: 409,
  PAYMENT_ALREADY_INITIATED: 409,
  PAYMENT_AMOUNT_MISMATCH: 400,
  PAYMENT_VERIFICATION_FAILED: 400,
  PAYMENT_INITIATION_FAILED: 502,
  PAYMENT_FAILED: 400,
  PAYMENT_CANCELLED: 400,
  INVALID_PAYMENT_GATEWAY: 400,
  PAYMENT_GATEWAY_NOT_SUPPORTED: 400,
  PAYMENT_PREVIOUSLY_FAILED: 409,
  PAYMENT_PREVIOUSLY_CANCELLED: 409,
  INVALID_PAYMENT_CALLBACK: 400,

  // ============================================================
  // SSLCommerz
  // ============================================================
  SSLCOMMERZ_CREDENTIALS_MISSING: 500,
  SSLCOMMERZ_INITIATION_FAILED: 502,
  SSLCOMMERZ_VALIDATION_FAILED: 502,
  SSLCOMMERZ_GATEWAY_NOT_IMPLEMENTED: 501,

  // ============================================================
  // Stripe
  // ============================================================
  STRIPE_GATEWAY_NOT_IMPLEMENTED: 501,

  // ============================================================
  // Media
  // ============================================================
  INVALID_UPLOADED_BY_ID: 400,
  INVALID_MEDIA_ID: 400,
  MEDIA_NOT_FOUND: 404,
  MEDIA_IN_USE: 409,
  MEDIA_DELETE_FAILED: 502,
  MEDIA_NOT_ALLOWED_FOR_PRODUCT: 400,
  MEDIA_NOT_ALLOWED_FOR_PRODUCT_VARIANT: 400,
  DUPLICATE_MEDIA_ID: 400,
  INVALID_MEDIA_FILE_TYPE: 400,
  PRODUCT_VARIANT_PRIMARY_IMAGE_REQUIRED: 400,
  INVALID_CREATED_BY_ID: 400,
  INVALID_MEDIA_FOLDER_ID: 400,
  INVALID_MEDIA_FOLDER_SLUG: 400,

  MEDIA_FOLDER_NOT_FOUND: 404,
  SYSTEM_MEDIA_FOLDER_NOT_FOUND: 404,

  MEDIA_FOLDER_NAME_ALREADY_EXISTS: 409,
  MEDIA_FOLDER_SLUG_ALREADY_EXISTS: 409,
  MEDIA_FOLDER_IN_USE: 409,

  SYSTEM_MEDIA_FOLDER_CANNOT_BE_MODIFIED: 403,
  SYSTEM_MEDIA_FOLDER_CANNOT_BE_DELETED: 403,
};

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);

  // Multer errors
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, 'Image size cannot exceed 5 MB.', 400);
    }

    if (err.code === 'LIMIT_FILE_COUNT') {
      return sendError(res, 'Too many files uploaded.', 400);
    }

    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return sendError(res, 'Unexpected file upload.', 400);
    }

    return sendError(res, 'Invalid file upload.', 400);
  }

  // Zod validation errors
  if (err instanceof ZodError) {
    const firstError = err.issues[0];

    return sendError(res, firstError.message, 400);
  }

  const statusCode = errorStatusMap[err.message] ?? 500;

  const message = statusCode === 500 ? 'Internal Server Error' : err.message;

  return sendError(res, message, statusCode);
};
