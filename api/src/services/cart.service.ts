import { Types } from 'mongoose';

import { Bundle } from '../models/bundle.model';
import { Cart } from '../models/cart.model';
import { Product } from '../models/product.model';
import { ProductVariant } from '../models/product-variant.model';

import type {
  AddToCartInput,
  CartItemType,
  RemoveCartItemInput,
  UpdateCartItemInput,
} from '../validators/cart.validators';

/*
 * ============================================================
 * CONSTANTS
 * ============================================================
 */

const CART_NOT_FOUND = 'Cart not found';
const PRODUCT_NOT_FOUND = 'Product not found';
const VARIANT_NOT_FOUND = 'Product variant not found';
const BUNDLE_NOT_FOUND = 'Bundle not found';
const INVALID_CART_ITEM = 'Invalid cart item';
const INACTIVE_PRODUCT = 'Product is not active';
const INACTIVE_VARIANT = 'Product variant is not active';
const INACTIVE_BUNDLE = 'Bundle is not active';
const INSUFFICIENT_STOCK = 'Insufficient stock';

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

// type PopulatedCartItem = {
//   type: CartItemType;
//   product?: Types.ObjectId;
//   variant?: Types.ObjectId;
//   bundle?: Types.ObjectId;
//   quantity: number;
// };

// type BundleComponent = {
//   productVariant: Types.ObjectId;
//   quantity: number;
// };

type BundleAvailabilityResult = {
  availableQuantity: number;

  isAvailable: boolean;

  limitingVariant: {
    variantId: string;
    sku: string;
    stockQuantity: number;
    requiredQuantity: number;
  } | null;
};

/*
 * ============================================================
 * HELPERS
 * ============================================================
 */

const validateObjectId = (id: string, field = 'ID') => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${field}`);
  }
};

/*
 * ============================================================
 * FIND CART
 * ============================================================
 */

const findCartByUser = async (userId: string) => {
  validateObjectId(userId, 'user ID');

  return Cart.findOne({
    user: new Types.ObjectId(userId),
  });
};

/*
 * ============================================================
 * GET BUNDLE AVAILABILITY
 * ============================================================
 *
 * Bundle has no independent stock.
 *
 * Availability is calculated from all component variants:
 *
 *   floor(variant stock / required quantity)
 *
 * The minimum value determines bundle availability.
 * ============================================================
 */

const getBundleAvailability = async (bundleId: string): Promise<BundleAvailabilityResult> => {
  validateObjectId(bundleId, 'bundle ID');

  const bundle = await Bundle.findById(bundleId).select('items status').populate({
    path: 'items.productVariant',
    select: 'sku stockQuantity isActive',
  });

  if (!bundle) {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  if (bundle.status !== 'active') {
    return {
      availableQuantity: 0,

      isAvailable: false,

      limitingVariant: null,
    };
  }

  let availableQuantity = Number.MAX_SAFE_INTEGER;

  let limitingVariant: BundleAvailabilityResult['limitingVariant'] = null;

  for (const item of bundle.items) {
    const variant = item.productVariant as unknown as {
      _id: Types.ObjectId;
      sku: string;
      stockQuantity: number;
      isActive: boolean;
    } | null;

    /*
     * Missing/inactive component.
     */
    if (!variant || !variant.isActive) {
      return {
        availableQuantity: 0,

        isAvailable: false,

        limitingVariant: {
          variantId: variant?._id?.toString() ?? '',

          sku: variant?.sku ?? '',

          stockQuantity: 0,

          requiredQuantity: item.quantity,
        },
      };
    }

    const itemAvailableQuantity = Math.floor(variant.stockQuantity / item.quantity);

    if (itemAvailableQuantity < availableQuantity) {
      availableQuantity = itemAvailableQuantity;

      limitingVariant = {
        variantId: variant._id.toString(),

        sku: variant.sku,

        stockQuantity: variant.stockQuantity,

        requiredQuantity: item.quantity,
      };
    }
  }

  if (availableQuantity === Number.MAX_SAFE_INTEGER) {
    availableQuantity = 0;
  }

  return {
    availableQuantity,

    isAvailable: availableQuantity > 0,

    limitingVariant,
  };
};

/*
 * ============================================================
 * VALIDATE PRODUCT ITEM
 * ============================================================
 */

const validateProductCartItem = async (productId: string, variantId: string, quantity: number) => {
  validateObjectId(productId, 'product ID');

  validateObjectId(variantId, 'variant ID');

  const [product, variant] = await Promise.all([
    Product.findOne({
      _id: productId,
      status: 'active',
    }),

    ProductVariant.findOne({
      _id: variantId,
      isActive: true,
    }),
  ]);

  if (!product) {
    const exists = await Product.exists({
      _id: productId,
    });

    if (exists) {
      throw new Error(INACTIVE_PRODUCT);
    }

    throw new Error(PRODUCT_NOT_FOUND);
  }

  if (!variant) {
    const exists = await ProductVariant.exists({
      _id: variantId,
    });

    if (exists) {
      throw new Error(INACTIVE_VARIANT);
    }

    throw new Error(VARIANT_NOT_FOUND);
  }

  /*
   * Variant must belong to the selected product.
   */
  if (variant.product.toString() !== product._id.toString()) {
    throw new Error('Product variant does not belong to the selected product');
  }

  /*
   * Stock validation.
   */
  if (variant.stockQuantity < quantity) {
    throw new Error(INSUFFICIENT_STOCK);
  }

  return {
    product,
    variant,
  };
};

/*
 * ============================================================
 * VALIDATE BUNDLE ITEM
 * ============================================================
 */

const validateBundleCartItem = async (bundleId: string, quantity: number) => {
  validateObjectId(bundleId, 'bundle ID');

  const bundle = await Bundle.findById(bundleId);

  if (!bundle) {
    throw new Error(BUNDLE_NOT_FOUND);
  }

  if (bundle.status !== 'active') {
    throw new Error(INACTIVE_BUNDLE);
  }

  const availability = await getBundleAvailability(bundleId);

  if (availability.availableQuantity < quantity) {
    throw new Error(`${INSUFFICIENT_STOCK} for this bundle`);
  }

  return {
    bundle,
    availability,
  };
};

/*
 * ============================================================
 * FIND EXISTING CART ITEM
 * ============================================================
 */

const findExistingCartItem = (
  cart: InstanceType<typeof Cart>,
  data: {
    type: CartItemType;
    variantId?: string;
    bundleId?: string;
  },
) => {
  return cart.items.find((item) => {
    if (item.type !== data.type) {
      return false;
    }

    if (data.type === 'PRODUCT') {
      return item.variant?.toString() === data.variantId;
    }

    if (data.type === 'BUNDLE') {
      return item.bundle?.toString() === data.bundleId;
    }

    return false;
  });
};

/*
 * ============================================================
 * ADD TO CART
 * ============================================================
 */

export const addToCart = async (userId: string, data: AddToCartInput) => {
  validateObjectId(userId, 'user ID');

  /*
   * ----------------------------------------------------------
   * PRODUCT
   * ----------------------------------------------------------
   */

  if (data.type === 'PRODUCT') {
    if (!data.productId || !data.variantId) {
      throw new Error(INVALID_CART_ITEM);
    }

    const { product, variant } = await validateProductCartItem(
      data.productId,
      data.variantId,
      data.quantity,
    );

    let cart = await findCartByUser(userId);

    if (!cart) {
      cart = new Cart({
        user: new Types.ObjectId(userId),

        items: [
          {
            type: 'PRODUCT',

            product: product._id,

            variant: variant._id,

            quantity: data.quantity,
          },
        ],
      });

      await cart.save();

      return getMyCart(userId);
    }

    const existingItem = findExistingCartItem(cart, {
      type: 'PRODUCT',

      variantId: data.variantId,
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + data.quantity;

      if (variant.stockQuantity < newQuantity) {
        throw new Error(INSUFFICIENT_STOCK);
      }

      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        type: 'PRODUCT',

        product: product._id,

        variant: variant._id,

        quantity: data.quantity,
      });
    }

    await cart.save();

    return getMyCart(userId);
  }

  /*
   * ----------------------------------------------------------
   * BUNDLE
   * ----------------------------------------------------------
   */

  if (data.type === 'BUNDLE') {
    if (!data.bundleId) {
      throw new Error(INVALID_CART_ITEM);
    }

    const { bundle } = await validateBundleCartItem(data.bundleId, data.quantity);

    let cart = await findCartByUser(userId);

    if (!cart) {
      cart = new Cart({
        user: new Types.ObjectId(userId),

        items: [
          {
            type: 'BUNDLE',

            bundle: bundle._id,

            quantity: data.quantity,
          },
        ],
      });

      await cart.save();

      return getMyCart(userId);
    }

    const existingItem = findExistingCartItem(cart, {
      type: 'BUNDLE',

      bundleId: data.bundleId,
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + data.quantity;

      const availability = await getBundleAvailability(data.bundleId);

      if (availability.availableQuantity < newQuantity) {
        throw new Error(`${INSUFFICIENT_STOCK} for this bundle`);
      }

      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        type: 'BUNDLE',

        bundle: bundle._id,

        quantity: data.quantity,
      });
    }

    await cart.save();

    return getMyCart(userId);
  }

  throw new Error(INVALID_CART_ITEM);
};

/*
 * ============================================================
 * UPDATE CART ITEM
 * ============================================================
 *
 * The controller/service identifies the item by:
 *
 *   type + variantId
 *
 * or
 *
 *   type + bundleId
 *
 * Quantity is the only mutable field.
 * ============================================================
 */

export const updateCartItem = async (
  userId: string,
  item: RemoveCartItemInput,
  data: UpdateCartItemInput,
) => {
  validateObjectId(userId, 'user ID');

  const cart = await findCartByUser(userId);

  if (!cart) {
    throw new Error(CART_NOT_FOUND);
  }

  const existingItem = findExistingCartItem(cart, item);

  if (!existingItem) {
    throw new Error('Cart item not found');
  }

  /*
   * ----------------------------------------------------------
   * PRODUCT
   * ----------------------------------------------------------
   */

  if (item.type === 'PRODUCT') {
    if (!item.variantId) {
      throw new Error(INVALID_CART_ITEM);
    }

    const variant = await ProductVariant.findById(item.variantId);

    if (!variant) {
      throw new Error(VARIANT_NOT_FOUND);
    }

    if (!variant.isActive) {
      throw new Error(INACTIVE_VARIANT);
    }

    if (variant.stockQuantity < data.quantity) {
      throw new Error(INSUFFICIENT_STOCK);
    }

    existingItem.quantity = data.quantity;
  }

  /*
   * ----------------------------------------------------------
   * BUNDLE
   * ----------------------------------------------------------
   */

  if (item.type === 'BUNDLE') {
    if (!item.bundleId) {
      throw new Error(INVALID_CART_ITEM);
    }

    await validateBundleCartItem(item.bundleId, data.quantity);

    existingItem.quantity = data.quantity;
  }

  await cart.save();

  return getMyCart(userId);
};

/*
 * ============================================================
 * REMOVE CART ITEM
 * ============================================================
 */

export const removeCartItem = async (userId: string, data: RemoveCartItemInput) => {
  validateObjectId(userId, 'user ID');

  const cart = await findCartByUser(userId);

  if (!cart) {
    throw new Error(CART_NOT_FOUND);
  }

  const existingItem = findExistingCartItem(cart, data);

  if (!existingItem) {
    throw new Error('Cart item not found');
  }

  const itemIndex = cart.items.indexOf(existingItem);

  if (itemIndex === -1) {
    throw new Error('Cart item not found');
  }

  cart.items.splice(itemIndex, 1);

  await cart.save();

  return getMyCart(userId);
};

/*
 * ============================================================
 * CLEAR CART
 * ============================================================
 */

export const clearCart = async (userId: string) => {
  validateObjectId(userId, 'user ID');

  const cart = await findCartByUser(userId);

  if (!cart) {
    throw new Error(CART_NOT_FOUND);
  }

  cart.set('items', []);

  await cart.save();

  return cart;
};

/*
 * ============================================================
 * GET MY CART
 * ============================================================
 */

export const getMyCart = async (userId: string) => {
  validateObjectId(userId, 'user ID');

  const cart = await Cart.findOne({
    user: new Types.ObjectId(userId),
  })
    .populate({
      path: 'items.product',

      select: 'name slug shortDescription images status',
    })
    .populate({
      path: 'items.variant',

      select: 'product sku price discountPrice stockQuantity unitName weight attributes isActive',
    })
    .populate({
      path: 'items.bundle',

      select:
        'name slug sku description images items regularPrice sellingPrice status startAt endAt',

      populate: {
        path: 'items.productVariant',

        select: 'product sku price discountPrice stockQuantity unitName weight attributes isActive',

        populate: {
          path: 'product',

          select: 'name slug images status',
        },
      },
    });

  /*
   * No cart exists yet.
   */
  if (!cart) {
    return {
      user: new Types.ObjectId(userId),

      items: [],
    };
  }

  return cart;
};
