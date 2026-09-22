import { Types } from 'mongoose';

import { Product, ProductVariant, Wishlist } from '../models';

import type { AddToWishlistInput } from '../validators/wishlist.validators';

export type WishlistOwner =
  | {
      type: 'USER';
      userId: string;
    }
  | {
      type: 'GUEST';
      guestId: string;
    };

type WishlistItemReference = {
  product?: Types.ObjectId;
  variant?: Types.ObjectId;
};

const INVALID_USER_ID = 'INVALID_USER_ID';
const INVALID_GUEST_ID = 'INVALID_GUEST_ID';
const INVALID_PRODUCT_ID = 'INVALID_PRODUCT_ID';
const INVALID_VARIANT_ID = 'INVALID_VARIANT_ID';

const PRODUCT_NOT_FOUND = 'PRODUCT_NOT_FOUND';
const VARIANT_NOT_FOUND = 'VARIANT_NOT_FOUND';
const VARIANT_NOT_BELONG_TO_PRODUCT = 'VARIANT_NOT_BELONG_TO_PRODUCT';

const WISHLIST_NOT_FOUND = 'WISHLIST_NOT_FOUND';
const WISHLIST_ITEM_NOT_FOUND = 'WISHLIST_ITEM_NOT_FOUND';

const validateOwner = (owner: WishlistOwner) => {
  if (owner.type === 'USER') {
    if (!Types.ObjectId.isValid(owner.userId)) {
      throw new Error(INVALID_USER_ID);
    }

    return;
  }

  if (!owner.guestId || owner.guestId.length < 10) {
    throw new Error(INVALID_GUEST_ID);
  }
};

const getWishlistQuery = (owner: WishlistOwner) => {
  validateOwner(owner);

  if (owner.type === 'USER') {
    return {
      user: new Types.ObjectId(owner.userId),
    };
  }

  return {
    guestId: owner.guestId,
  };
};

const validateProductAndVariant = async (productId: string, variantId: string) => {
  if (!Types.ObjectId.isValid(productId)) {
    throw new Error(INVALID_PRODUCT_ID);
  }

  if (!Types.ObjectId.isValid(variantId)) {
    throw new Error(INVALID_VARIANT_ID);
  }

  const product = await Product.findOne({
    _id: productId,
    status: 'active',
  });

  if (!product) {
    throw new Error(PRODUCT_NOT_FOUND);
  }

  const variant = await ProductVariant.findOne({
    _id: variantId,
    product: product._id,
    isActive: true,
  });

  if (!variant) {
    const existingVariant = await ProductVariant.findById(variantId);

    if (!existingVariant) {
      throw new Error(VARIANT_NOT_FOUND);
    }

    throw new Error(VARIANT_NOT_BELONG_TO_PRODUCT);
  }

  return {
    product,
    variant,
  };
};

const populateWishlist = <
  T extends {
    populate: (paths: unknown) => unknown;
  },
>(
  wishlist: T,
) => {
  return wishlist.populate([
    {
      path: 'items.product',
      select: 'name slug description brand category images status',
    },
    {
      path: 'items.variant',
      select: 'sku price discountPrice stockQuantity attributes images isActive product',
    },
  ]);
};

export const addToWishlistForOwner = async (owner: WishlistOwner, data: AddToWishlistInput) => {
  validateOwner(owner);

  const { product, variant } = await validateProductAndVariant(data.productId, data.variantId);

  const query = getWishlistQuery(owner);

  let wishlist = await Wishlist.findOne(query);

  if (!wishlist) {
    wishlist = await Wishlist.create({
      ...(owner.type === 'USER'
        ? {
            user: new Types.ObjectId(owner.userId),
          }
        : {
            guestId: owner.guestId,
          }),
      items: [
        {
          product: product._id,
          variant: variant._id,
        },
      ],
    });
  } else {
    const alreadyExists = wishlist.items.some(
      (item: WishlistItemReference) => item.variant?.toString() === variant._id.toString(),
    );

    if (!alreadyExists) {
      wishlist.items.push({
        product: product._id,
        variant: variant._id,
      });

      await wishlist.save();
    }
  }

  return populateWishlist(wishlist);
};

/**
 * Backward-compatible authenticated helper.
 */
export const addToWishlist = async (userId: string, data: AddToWishlistInput) => {
  return addToWishlistForOwner(
    {
      type: 'USER',
      userId,
    },
    data,
  );
};

export const getWishlistForOwner = async (owner: WishlistOwner) => {
  validateOwner(owner);

  const query = getWishlistQuery(owner);

  const wishlist = await Wishlist.findOne(query);

  if (!wishlist) {
    return {
      ...(owner.type === 'USER'
        ? {
            user: owner.userId,
          }
        : {
            guestId: owner.guestId,
          }),
      items: [],
    };
  }

  return populateWishlist(wishlist);
};

/**
 * Backward-compatible authenticated helper.
 */
export const getWishlist = async (userId: string) => {
  return getWishlistForOwner({
    type: 'USER',
    userId,
  });
};

export const removeFromWishlistForOwner = async (owner: WishlistOwner, variantId: string) => {
  validateOwner(owner);

  if (!Types.ObjectId.isValid(variantId)) {
    throw new Error(INVALID_VARIANT_ID);
  }

  const wishlist = await Wishlist.findOne(getWishlistQuery(owner));

  if (!wishlist) {
    throw new Error(WISHLIST_NOT_FOUND);
  }

  const itemIndex = wishlist.items.findIndex(
    (item: WishlistItemReference) => item.variant?.toString() === variantId,
  );

  if (itemIndex === -1) {
    throw new Error(WISHLIST_ITEM_NOT_FOUND);
  }

  wishlist.items.splice(itemIndex, 1);

  await wishlist.save();

  return populateWishlist(wishlist);
};

/**
 * Backward-compatible authenticated helper.
 */
export const removeFromWishlist = async (userId: string, variantId: string) => {
  return removeFromWishlistForOwner(
    {
      type: 'USER',
      userId,
    },
    variantId,
  );
};

export const clearWishlistForOwner = async (owner: WishlistOwner) => {
  validateOwner(owner);

  const wishlist = await Wishlist.findOne(getWishlistQuery(owner));

  if (!wishlist) {
    return getWishlistForOwner(owner);
  }

  wishlist.items.splice(0, wishlist.items.length);

  await wishlist.save();

  return populateWishlist(wishlist);
};

/**
 * Backward-compatible authenticated helper.
 */
export const clearWishlist = async (userId: string) => {
  return clearWishlistForOwner({
    type: 'USER',
    userId,
  });
};

export const mergeGuestWishlistIntoUserWishlist = async (userId: string, guestId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error(INVALID_USER_ID);
  }

  if (!guestId || guestId.length < 10) {
    throw new Error(INVALID_GUEST_ID);
  }

  const [guestWishlist, userWishlist] = await Promise.all([
    Wishlist.findOne({
      guestId,
    }),

    Wishlist.findOne({
      user: new Types.ObjectId(userId),
    }),
  ]);

  if (!guestWishlist) {
    return getWishlistForOwner({
      type: 'USER',
      userId,
    });
  }

  if (guestWishlist.items.length === 0) {
    await Wishlist.deleteOne({
      _id: guestWishlist._id,
      guestId,
    });

    return getWishlistForOwner({
      type: 'USER',
      userId,
    });
  }

  const targetWishlist =
    userWishlist ??
    new Wishlist({
      user: new Types.ObjectId(userId),
      items: [],
    });

  for (const guestItem of guestWishlist.items) {
    if (!guestItem.product || !guestItem.variant) {
      continue;
    }

    const variantId = guestItem.variant.toString();

    const alreadyExists = targetWishlist.items.some(
      (item: WishlistItemReference) => item.variant?.toString() === variantId,
    );

    if (alreadyExists) {
      continue;
    }

    await validateProductAndVariant(guestItem.product.toString(), variantId);

    targetWishlist.items.push({
      product: guestItem.product,
      variant: guestItem.variant,
    });
  }

  await targetWishlist.save();

  await Wishlist.deleteOne({
    _id: guestWishlist._id,
    guestId,
  });

  return getWishlistForOwner({
    type: 'USER',
    userId,
  });
};
