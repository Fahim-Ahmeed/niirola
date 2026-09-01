const ERROR_MESSAGES: Record<string, string> = {
  CATEGORY_NAME_ALREADY_EXISTS: 'Category name already exists. Please choose a different name.',

  CATEGORY_NOT_FOUND: 'Category not found.',

  MEDIA_NOT_ALLOWED_FOR_CATEGORY: 'Please select an image from the category media folder.',

  MEDIA_NOT_FOUND: 'Selected media was not found.',

  VALIDATION_ERROR: 'Please check the information you provided.',

  UNAUTHORIZED: 'Your session has expired. Please login again.',

  FORBIDDEN: 'You do not have permission to perform this action.',

  INTERNAL_SERVER_ERROR: 'Something went wrong on the server. Please try again.',
  CATEGORY_HAS_ACTIVE_PRODUCTS:
    'This category cannot be deactivated while it has active products. Please deactivate or move those products first.',
};

export const getErrorMessage = (errorCode: string): string => {
  return ERROR_MESSAGES[errorCode] ?? 'Something went wrong. Please try again.';
};
