const ERROR_MESSAGES: Record<string, string> = {
  // ============================================================
  // General
  // ============================================================
  VALIDATION_ERROR: 'Please check the information you provided.',

  UNAUTHORIZED: 'Your session has expired. Please login again.',

  FORBIDDEN: 'You do not have permission to perform this action.',

  INTERNAL_SERVER_ERROR: 'Something went wrong on the server. Please try again.',

  // ============================================================
  // Brand
  // ============================================================
  INVALID_BRAND_ID: 'Invalid brand ID.',

  BRAND_NAME_ALREADY_EXISTS: 'Brand name already exists. Please choose a different name.',

  BRAND_SLUG_ALREADY_EXISTS: 'Brand slug already exists. Please choose a different slug.',

  BRAND_NOT_FOUND: 'Brand not found.',

  // ============================================================
  // Category
  // ============================================================
  INVALID_CATEGORY_ID: 'Invalid category ID.',

  CATEGORY_NAME_ALREADY_EXISTS: 'Category name already exists. Please choose a different name.',

  CATEGORY_SLUG_ALREADY_EXISTS: 'Category slug already exists. Please choose a different slug.',

  CATEGORY_NOT_FOUND: 'Category not found.',

  MEDIA_NOT_ALLOWED_FOR_CATEGORY: 'Please select an image from the category media folder.',

  CATEGORY_HAS_ACTIVE_PRODUCTS:
    'This category cannot be deactivated while it has active products. Please deactivate or move those products first.',

  // ============================================================
  // Product
  // ============================================================
  INVALID_PRODUCT_ID: 'Invalid product ID.',
  PRODUCT_SLUG_ALREADY_EXISTS: 'A product with this slug already exists.',
  PRODUCT_NOT_FOUND: 'Product not found.',
  PRODUCT_DRAFT_NOT_FOUND: 'Product draft not found.',
  PRODUCT_DRAFT_INCOMPLETE:
    'This product draft is incomplete. Please complete all required information before publishing.',
  PRODUCT_VARIANT_REQUIRED: 'At least one active product variant is required.',
  PRODUCT_HAS_ACTIVE_VARIANTS:
    'This product cannot be deactivated because it has active variants. Please deactivate all active variants first.',
  MEDIA_NOT_ALLOWED_FOR_PRODUCT: 'Please select images from the product media folder.',

  // ============================================================
  // Product Variant
  // ============================================================
  INVALID_PRODUCT_VARIANT_ID: 'Invalid product variant ID.',

  PRODUCT_VARIANT_SKU_ALREADY_EXISTS: 'A variant with this SKU already exists.',

  PRODUCT_VARIANT_NOT_FOUND: 'Product variant not found.',

  PRODUCT_NOT_FOUND_FOR_VARIANT: 'The parent product does not exist.',

  DISCOUNT_PRICE_CANNOT_BE_GREATER_THAN_PRICE: 'Selling price cannot be greater than price.',

  BUYING_PRICE_CANNOT_BE_GREATER_THAN_PRICE: 'Buying price cannot be greater than price.',

  PRODUCT_VARIANT_LAST_ACTIVE_CANNOT_BE_DEACTIVATED:
    'At least one active product variant is required.',

  MEDIA_NOT_ALLOWED_FOR_PRODUCT_VARIANT:
    'Please select images from the product variant media folder.',

  PRODUCT_VARIANT_PRIMARY_IMAGE_REQUIRED:
    'Exactly one primary image is required for a product variant.',

  // ============================================================
  // Media
  // ============================================================
  INVALID_MEDIA_ID: 'Invalid media ID.',

  MEDIA_NOT_FOUND: 'Selected media was not found.',

  MEDIA_IN_USE: 'This media is currently being used and cannot be deleted.',

  MEDIA_DELETE_FAILED: 'Failed to delete media. Please try again.',

  DUPLICATE_MEDIA_ID: 'The same media cannot be selected more than once.',

  INVALID_MEDIA_FILE_TYPE: 'Only JPEG, PNG, WebP, and AVIF images are allowed.',
};

export const getErrorMessage = (errorCode: string): string => {
  return ERROR_MESSAGES[errorCode] ?? 'Something went wrong. Please try again.';
};
