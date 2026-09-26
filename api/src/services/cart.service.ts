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

const CART_NOT_FOUND = 'Cart not found';
const PRODUCT_NOT_FOUND = 'Product not found';
const VARIANT_NOT_FOUND = 'Product variant not found';
const BUNDLE_NOT_FOUND = 'Bundle not found';
const INVALID_CART_ITEM = 'Invalid cart item';
const INACTIVE_PRODUCT = 'Product is not active';
const INACTIVE_VARIANT = 'Product variant is not active';
const INACTIVE_BUNDLE = 'Bundle is not active';
const INSUFFICIENT_STOCK = 'Insufficient stock';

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
 * CART OWNER
 * ============================================================
 *
 * A cart belongs to either:
 *
 * 1. AUTHENTICATED USER
 * 2. GUEST
 *
 * Never both.
 *
 * This allows us to keep the existing authenticated cart
 * behavior while adding guest cart support.
 * ============================================================
 */

export type CartOwner =
  | {
      type: 'USER';
      userId: string;
    }
  | {
      type: 'GUEST';
      guestId: string;
    };

const validateObjectId = (id: string, field = 'ID') => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${field}`);
  }
};

const validateGuestId = (guestId: string) => {
  if (!guestId || typeof guestId !== 'string' || guestId.length > 100) {
    throw new Error('Invalid guest cart ID');
  }
};

const validateCartOwner = (owner: CartOwner) => {
  if (owner.type === 'USER') {
    validateObjectId(owner.userId, 'user ID');
    return;
  }

  if (owner.type === 'GUEST') {
    validateGuestId(owner.guestId);
    return;
  }

  throw new Error('Invalid cart owner');
};

/*
 * ============================================================
 * FIND CART BY OWNER
 * ============================================================
 */

const findCartByOwner = async (owner: CartOwner) => {
  validateCartOwner(owner);

  if (owner.type === 'USER') {
    return Cart.findOne({
      user: new Types.ObjectId(owner.userId),
    });
  }

  return Cart.findOne({
    guestId: owner.guestId,
  });
};

/*
 * ============================================================
 * BUNDLE AVAILABILITY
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
 * PRODUCT CART ITEM VALIDATION
 * ============================================================
 *
 * Existing business rules are preserved.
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
   * IMPORTANT:
   * A variant must belong to the selected product.
   */
  if (variant.product.toString() !== product._id.toString()) {
    throw new Error('Product variant does not belong to the selected product');
  }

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
 * BUNDLE CART ITEM VALIDATION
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

  /*
   * ----------------------------------------------------------
   * BUNDLE SCHEDULE VALIDATION
   * ----------------------------------------------------------
   *
   * startAt:
   *   now < startAt → not purchasable
   *
   * endAt:
   *   now >= endAt → expired
   *
   * Missing startAt/endAt means no restriction.
   * ----------------------------------------------------------
   */

  const now = new Date();

  if (bundle.startAt && bundle.startAt > now) {
    throw new Error(INACTIVE_BUNDLE);
  }

  if (bundle.endAt && bundle.endAt <= now) {
    throw new Error(INACTIVE_BUNDLE);
  }

  /*
   * ----------------------------------------------------------
   * COMPONENT STOCK VALIDATION
   * ----------------------------------------------------------
   */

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
 *
 * PRODUCT identity  -> variantId
 * BUNDLE identity   -> bundleId
 *
 * This behavior remains unchanged.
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
 *
 * New owner-based implementation.
 *
 * Existing authenticated cart can call this using:
 *
 * {
 *   type: 'USER',
 *   userId
 * }
 *
 * Guest cart can call it using:
 *
 * {
 *   type: 'GUEST',
 *   guestId
 * }
 * ============================================================
 */

export const addToCartForOwner = async (owner: CartOwner, data: AddToCartInput) => {
  validateCartOwner(owner);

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

    let cart = await findCartByOwner(owner);

    if (!cart) {
      const cartData =
        owner.type === 'USER'
          ? {
              user: new Types.ObjectId(owner.userId),
              items: [
                {
                  type: 'PRODUCT' as const,
                  product: product._id,
                  variant: variant._id,
                  quantity: data.quantity,
                },
              ],
            }
          : {
              guestId: owner.guestId,
              items: [
                {
                  type: 'PRODUCT' as const,
                  product: product._id,
                  variant: variant._id,
                  quantity: data.quantity,
                },
              ],
            };

      cart = new Cart(cartData);

      await cart.save();

      return getCartForOwner(owner);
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

    return getCartForOwner(owner);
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

    let cart = await findCartByOwner(owner);

    if (!cart) {
      const cartData =
        owner.type === 'USER'
          ? {
              user: new Types.ObjectId(owner.userId),
              items: [
                {
                  type: 'BUNDLE' as const,
                  bundle: bundle._id,
                  quantity: data.quantity,
                },
              ],
            }
          : {
              guestId: owner.guestId,
              items: [
                {
                  type: 'BUNDLE' as const,
                  bundle: bundle._id,
                  quantity: data.quantity,
                },
              ],
            };

      cart = new Cart(cartData);

      await cart.save();

      return getCartForOwner(owner);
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

    return getCartForOwner(owner);
  }

  throw new Error(INVALID_CART_ITEM);
};

/*
 * ============================================================
 * BACKWARD-COMPATIBLE ADD TO CART
 * ============================================================
 *
 * Existing controller can continue calling:
 *
 * addToCart(userId, data)
 *
 * No existing authenticated behavior is changed.
 * ============================================================
 */

export const addToCart = async (userId: string, data: AddToCartInput) => {
  validateObjectId(userId, 'user ID');

  return addToCartForOwner(
    {
      type: 'USER',
      userId,
    },
    data,
  );
};

/*
 * ============================================================
 * UPDATE CART ITEM
 * ============================================================
 */

export const updateCartItemForOwner = async (
  owner: CartOwner,
  item: RemoveCartItemInput,
  data: UpdateCartItemInput,
) => {
  validateCartOwner(owner);

  const cart = await findCartByOwner(owner);

  if (!cart) {
    throw new Error(CART_NOT_FOUND);
  }

  const existingItem = findExistingCartItem(cart, item);

  if (!existingItem) {
    throw new Error('Cart item not found');
  }

  /*
   * PRODUCT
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
   * BUNDLE
   */

  if (item.type === 'BUNDLE') {
    if (!item.bundleId) {
      throw new Error(INVALID_CART_ITEM);
    }

    await validateBundleCartItem(item.bundleId, data.quantity);

    existingItem.quantity = data.quantity;
  }

  await cart.save();

  return getCartForOwner(owner);
};

/*
 * ============================================================
 * BACKWARD-COMPATIBLE USER UPDATE
 * ============================================================
 */

export const updateCartItem = async (
  userId: string,
  item: RemoveCartItemInput,
  data: UpdateCartItemInput,
) => {
  validateObjectId(userId, 'user ID');

  return updateCartItemForOwner(
    {
      type: 'USER',
      userId,
    },
    item,
    data,
  );
};

/*
 * ============================================================
 * REMOVE CART ITEM
 * ============================================================
 */

export const removeCartItemForOwner = async (owner: CartOwner, data: RemoveCartItemInput) => {
  validateCartOwner(owner);

  const cart = await findCartByOwner(owner);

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

  return getCartForOwner(owner);
};

/*
 * ============================================================
 * BACKWARD-COMPATIBLE USER REMOVE
 * ============================================================
 */

export const removeCartItem = async (userId: string, data: RemoveCartItemInput) => {
  validateObjectId(userId, 'user ID');

  return removeCartItemForOwner(
    {
      type: 'USER',
      userId,
    },
    data,
  );
};

/*
 * ============================================================
 * CLEAR CART
 * ============================================================
 */

export const clearCartForOwner = async (owner: CartOwner) => {
  validateCartOwner(owner);

  const cart = await findCartByOwner(owner);

  if (!cart) {
    throw new Error(CART_NOT_FOUND);
  }

  cart.set('items', []);

  await cart.save();

  return cart;
};

/*
 * ============================================================
 * BACKWARD-COMPATIBLE USER CLEAR
 * ============================================================
 */

export const clearCart = async (userId: string) => {
  validateObjectId(userId, 'user ID');

  return clearCartForOwner({
    type: 'USER',
    userId,
  });
};

/*
 * ============================================================
 * MERGE GUEST CART INTO USER CART
 * ============================================================
 *
 * Guest cart is merged into the authenticated user's cart.
 *
 * PRODUCT identity:
 *   → variantId
 *
 * BUNDLE identity:
 *   → bundleId
 *
 * Duplicate items:
 *   → quantities are added
 *
 * Stock:
 *   → backend remains authoritative
 *
 * IMPORTANT:
 *   All guest cart items are validated BEFORE the user cart
 *   is modified.
 *
 * If any guest item is invalid, inactive, or unavailable:
 *   → merge fails
 *   → user cart is not changed
 *   → guest cart remains untouched
 *
 * Guest cart is deleted only after the complete merge is
 * successfully saved.
 * ============================================================
 */

export const mergeGuestCartIntoUserCart = async (userId: string, guestId: string) => {
  validateObjectId(userId, 'user ID');
  validateGuestId(guestId);

  /*
   * ----------------------------------------------------------
   * FIND CARTS
   * ----------------------------------------------------------
   */

  const [guestCart, userCart] = await Promise.all([
    Cart.findOne({
      guestId,
    }),

    Cart.findOne({
      user: new Types.ObjectId(userId),
    }),
  ]);

  /*
   * No guest cart:
   * Nothing needs to be merged.
   *
   * Return the existing user cart or the normal empty
   * authenticated cart shape.
   */

  if (!guestCart) {
    return getCartForOwner({
      type: 'USER',
      userId,
    });
  }

  /*
   * Empty guest cart:
   * There is nothing to merge, so safely remove the empty
   * guest cart.
   */

  if (guestCart.items.length === 0) {
    await Cart.deleteOne({
      _id: guestCart._id,
      guestId,
    });

    return getCartForOwner({
      type: 'USER',
      userId,
    });
  }

  /*
   * ----------------------------------------------------------
   * PREPARE USER CART
   * ----------------------------------------------------------
   */

  const targetCart =
    userCart ??
    new Cart({
      user: new Types.ObjectId(userId),
      items: [],
    });

  /*
   * ----------------------------------------------------------
   * VALIDATE + PREPARE EVERY GUEST ITEM
   * ----------------------------------------------------------
   *
   * We intentionally do this before saving anything.
   *
   * This prevents a situation where:
   *
   * Guest item 1 → merged
   * Guest item 2 → fails
   *
   * and leaves the cart partially merged.
   * ----------------------------------------------------------
   */

  for (const guestItem of guestCart.items) {
    /*
     * --------------------------------------------------------
     * PRODUCT
     * --------------------------------------------------------
     */

    if (guestItem.type === 'PRODUCT') {
      if (!guestItem.product || !guestItem.variant) {
        throw new Error(INVALID_CART_ITEM);
      }

      const productId = guestItem.product.toString();
      const variantId = guestItem.variant.toString();

      const existingItem = findExistingCartItem(targetCart, {
        type: 'PRODUCT',
        variantId,
      });

      const finalQuantity = existingItem
        ? existingItem.quantity + guestItem.quantity
        : guestItem.quantity;

      /*
       * This validates:
       *
       * - product exists
       * - product is active
       * - variant exists
       * - variant is active
       * - variant belongs to product
       * - final quantity is within stock
       */

      const { product, variant } = await validateProductCartItem(
        productId,
        variantId,
        finalQuantity,
      );

      if (existingItem) {
        existingItem.quantity = finalQuantity;
      } else {
        targetCart.items.push({
          type: 'PRODUCT',
          product: product._id,
          variant: variant._id,
          quantity: guestItem.quantity,
        });
      }

      continue;
    }

    /*
     * --------------------------------------------------------
     * BUNDLE
     * --------------------------------------------------------
     */

    if (guestItem.type === 'BUNDLE') {
      if (!guestItem.bundle) {
        throw new Error(INVALID_CART_ITEM);
      }

      const bundleId = guestItem.bundle.toString();

      const existingItem = findExistingCartItem(targetCart, {
        type: 'BUNDLE',
        bundleId,
      });

      const finalQuantity = existingItem
        ? existingItem.quantity + guestItem.quantity
        : guestItem.quantity;

      /*
       * This validates:
       *
       * - bundle exists
       * - bundle is active
       * - all required variants are active
       * - required stock is available
       * - combined quantity is available
       */

      const { bundle } = await validateBundleCartItem(bundleId, finalQuantity);

      if (existingItem) {
        existingItem.quantity = finalQuantity;
      } else {
        targetCart.items.push({
          type: 'BUNDLE',
          bundle: bundle._id,
          quantity: guestItem.quantity,
        });
      }

      continue;
    }

    throw new Error(INVALID_CART_ITEM);
  }

  /*
   * ----------------------------------------------------------
   * SAVE USER CART
   * ----------------------------------------------------------
   */

  await targetCart.save();

  /*
   * ----------------------------------------------------------
   * DELETE GUEST CART
   * ----------------------------------------------------------
   *
   * This happens only after the complete user-cart merge
   * has been successfully saved.
   * ----------------------------------------------------------
   */

  await Cart.deleteOne({
    _id: guestCart._id,
    guestId,
  });

  /*
   * ----------------------------------------------------------
   * RETURN MERGED USER CART
   * ----------------------------------------------------------
   */

  return getCartForOwner({
    type: 'USER',
    userId,
  });
};

/*
 * ============================================================
 * POPULATE CART
 * ============================================================
 */

const populateCart = (query: ReturnType<typeof Cart.findOne>) => {
  return query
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
};

/*
 * ============================================================
 * GET CART BY OWNER
 * ============================================================
 */

export const getCartForOwner = async (owner: CartOwner) => {
  validateCartOwner(owner);

  const cartQuery =
    owner.type === 'USER'
      ? Cart.findOne({
          user: new Types.ObjectId(owner.userId),
        })
      : Cart.findOne({
          guestId: owner.guestId,
        });

  const cart = await populateCart(cartQuery);

  if (!cart) {
    if (owner.type === 'USER') {
      /*
       * Preserve the existing authenticated response shape.
       */
      return {
        user: new Types.ObjectId(owner.userId),
        items: [],
      };
    }

    /*
     * Guest cart response.
     *
     * guestId is included so the frontend can identify
     * the guest cart if needed, while the actual ownership
     * should still come from the HttpOnly cookie.
     */
    return {
      guestId: owner.guestId,
      items: [],
    };
  }

  return cart;
};

/*
 * ============================================================
 * BACKWARD-COMPATIBLE GET MY CART
 * ============================================================
 */

export const getMyCart = async (userId: string) => {
  validateObjectId(userId, 'user ID');

  return getCartForOwner({
    type: 'USER',
    userId,
  });
};
