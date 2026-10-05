import { Request, Response, NextFunction} from 'express';
import type {
  GetAdminProductsQuery,
  GetProductsQuery,
} from '../validators/product.validators';
import {
  createProduct,
  createProductDraft,
  getProducts,
  getFeaturedProducts,
  getProductById,
  getProductBySlug,
  updateProduct,
  updateProductMerchandising,
  updateProductDraft,
  deleteProduct,
  deleteProductDraft,
  getAdminProducts,
  reactivateProduct,
  publishProduct,
} from '../services/product.service';
import {
  getProductSuggestions,
} from '../services/product/discovery/search-suggestions.service';
import {
  getRelatedProducts,
} from '../services/product/discovery/related.service';
type ProductIdParams = {
  id: string;
};

/*
 * ============================================================
 * CREATE COMPLETE PRODUCT
 * ============================================================
 *
 * Creates:
 * - Product
 * - Initial ProductVariant(s)
 *
 * Product service handles the MongoDB transaction.
 */

export const createProductController = async (req: Request, res: Response) => {
  const product = await createProduct(req.body);

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product,
  });
};


export const updateProductMerchandisingController = async (
  req: Request<ProductIdParams>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const product = await updateProductMerchandising(
      req.params.id,
      req.body,
    );

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};
/*
 * ============================================================
 * CREATE PRODUCT DRAFT
 * ============================================================
 *
 * Creates:
 * - Product only
 * - status -> draft
 *
 * Variants are NOT created here.
 *
 * ProductVariant has its own separate lifecycle.
 */

export const createProductDraftController = async (req: Request, res: Response) => {
  const product = await createProductDraft(req.body);

  res.status(201).json({
    success: true,
    message: 'Product draft saved successfully',
    data: product,
  });
};



export const getProductSuggestionsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const query =
      typeof req.query.q === 'string'
        ? req.query.q
        : '';

    const result =
      await getProductSuggestions(query);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
/*
 * ============================================================
 * GET ACTIVE PRODUCTS
 * ============================================================
 *
 * Public/customer product listing.
 *
 * Optional query:
 * ?category=category-slug
 */

/*
 * ============================================================
 * GET ACTIVE PRODUCTS
 * ============================================================
 *
 * Public/customer product listing.
 *
 * Supported query:
 * - search
 * - category
 * - brand
 * - minPrice
 * - maxPrice
 * - minRating
 * - inStock
 * - discount
 * - condition
 * - sort
 * - page
 * - limit
 * - attribute
 *
 * Query validation is handled by the route middleware.
 */


export const getProductsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const query = {
      ...req.query,

      minPrice:
        req.query.minPrice !== undefined
          ? Number(req.query.minPrice)
          : undefined,

      maxPrice:
        req.query.maxPrice !== undefined
          ? Number(req.query.maxPrice)
          : undefined,

      minRating:
        req.query.minRating !== undefined
          ? Number(req.query.minRating)
          : undefined,

      inStock:
        req.query.inStock === "true"
          ? true
          : req.query.inStock === "false"
            ? false
            : undefined,

      discount:
        req.query.discount === "true"
          ? true
          : req.query.discount === "false"
            ? false
            : undefined,

      page:
        req.query.page !== undefined
          ? Number(req.query.page)
          : undefined,

      limit:
        req.query.limit !== undefined
          ? Number(req.query.limit)
          : undefined,

      attribute:
        typeof req.query.attribute === "string"
          ? JSON.parse(req.query.attribute)
          : undefined,
    } as GetProductsQuery;

    const result = await getProducts(query);

    res.status(200).json({
      success: true,
      data: result.products,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * ============================================================
 * GET FEATURED PRODUCTS
 * ============================================================
 *
 * Public/customer featured product listing.
 *
 * Featured status is controlled internally.
 *
 * Supported query:
 * - search
 * - category
 * - brand
 * - minPrice
 * - maxPrice
 * - minRating
 * - inStock
 * - discount
 * - condition
 * - page
 * - limit
 * - attribute
 *
 * Sorting is always forced to:
 * featured
 */
export const getFeaturedProductsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const query = {
      ...req.query,

      minPrice:
        req.query.minPrice !== undefined
          ? Number(req.query.minPrice)
          : undefined,

      maxPrice:
        req.query.maxPrice !== undefined
          ? Number(req.query.maxPrice)
          : undefined,

      minRating:
        req.query.minRating !== undefined
          ? Number(req.query.minRating)
          : undefined,

      inStock:
        req.query.inStock === 'true'
          ? true
          : req.query.inStock === 'false'
            ? false
            : undefined,

      discount:
        req.query.discount === 'true'
          ? true
          : req.query.discount === 'false'
            ? false
            : undefined,

      page:
        req.query.page !== undefined
          ? Number(req.query.page)
          : undefined,

      limit:
        req.query.limit !== undefined
          ? Number(req.query.limit)
          : undefined,

      attribute:
        typeof req.query.attribute === 'string'
          ? JSON.parse(req.query.attribute)
          : undefined,
    } as GetProductsQuery;

    const result = await getFeaturedProducts(query);

    res.status(200).json({
      success: true,
      data: result.products,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/*
 * ============================================================
 * GET PRODUCT BY ID
 * ============================================================
 */

export const getProductByIdController = async (req: Request<ProductIdParams>, res: Response) => {
  const product = await getProductById(req.params.id);

  res.status(200).json({
    success: true,
    data: product,
  });
};

/*
 * ============================================================
 * GET PRODUCT BY SLUG
 * ============================================================
 */

export const getProductBySlugController = async (req: Request<{ slug: string }>, res: Response) => {
  const product = await getProductBySlug(req.params.slug);

  res.status(200).json({
    success: true,
    data: product,
  });
};

/*
 * ============================================================
 * ADMIN - GET PRODUCTS
 * ============================================================
 *
 * Supported statuses:
 * - active
 * - inactive
 * - draft
 * - all
 *
 * Example:
 * ?status=draft
 */

export const getAdminProductsController = async (req: Request, res: Response) => {
  const query = req.query as unknown as GetAdminProductsQuery;

  const result = await getAdminProducts(query);

  res.status(200).json({
    success: true,
    data: result,
  });
};

/*
 * ============================================================
 * UPDATE PRODUCT
 * ============================================================
 *
 * Product information only.
 *
 * Product variants are managed separately through
 * ProductVariant endpoints.
 *
 * Status is NOT changed here.
 */

export const updateProductController = async (req: Request<ProductIdParams>, res: Response) => {
  const product = await updateProduct(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: product,
  });
};

/*
 * ============================================================
 * UPDATE PRODUCT DRAFT
 * ============================================================
 *
 * Only works when Product status is:
 * draft
 *
 * Draft fields are intentionally permissive.
 *
 * Variants are NOT managed here.
 */

export const updateProductDraftController = async (
  req: Request<ProductIdParams>,
  res: Response,
) => {
  const product = await updateProductDraft(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Product draft updated successfully',
    data: product,
  });
};

/*
 * ============================================================
 * PUBLISH PRODUCT
 * ============================================================
 *
 * Lifecycle:
 *
 * DRAFT
 *   |
 *   | Publish
 *   v
 * ACTIVE
 *
 * Product service validates:
 * - required product fields
 * - active brand
 * - active category
 * - at least one active variant
 */

export const publishProductController = async (req: Request<ProductIdParams>, res: Response) => {
  const product = await publishProduct(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Product published successfully',
    data: product,
  });
};

/*
 * ============================================================
 * DELETE / DEACTIVATE PRODUCT
 * ============================================================
 *
 * Active product:
 * Product status -> inactive
 * Active variants -> inactive
 *
 * Draft product:
 * Handled separately through deleteProductDraft.
 */

export const deleteProductController = async (req: Request<ProductIdParams>, res: Response) => {
  const product = await deleteProduct(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Product deactivated successfully',
    data: product,
  });
};

/*
 * ============================================================
 * DELETE PRODUCT DRAFT
 * ============================================================
 *
 * Draft lifecycle:
 *
 * DRAFT
 *   |
 *   | Delete
 *   v
 * PERMANENTLY DELETED
 *
 * Drafts are not soft-deleted.
 */

export const deleteProductDraftController = async (
  req: Request<ProductIdParams>,
  res: Response,
) => {
  const product = await deleteProductDraft(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Product draft deleted successfully',
    data: product,
  });
};

/*
 * ============================================================
 * REACTIVATE PRODUCT
 * ============================================================
 *
 * Lifecycle:
 *
 * INACTIVE
 *   |
 *   | Reactivate
 *   v
 * ACTIVE
 *
 * Variants are NOT automatically reactivated.
 */

export const reactivateProductController = async (req: Request<ProductIdParams>, res: Response) => {
  const product = await reactivateProduct(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Product reactivated successfully',
    data: product,
  });
};
export const getRelatedProductsController = async (
  req: Request<
    { id: string },
    unknown,
    unknown,
    { limit?: number }
  >,
  res: Response,
) => {
  const result =
    await getRelatedProducts(
      req.params.id,
      req.query.limit,
    );

  res.status(200).json({
    success: true,
    data: result.products,
  });
};