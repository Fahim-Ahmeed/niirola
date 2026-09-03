import { Types } from 'mongoose';
import { Product, Wishlist } from '../models';
import { AddToWishlistInput } from '../validators/wishlist.validators';

export const addToWishlist = async (userId: string, data: AddToWishlistInput) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  if (!Types.ObjectId.isValid(data.productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const product = await Product.findOne({
    _id: data.productId,
    status: 'active',
  });

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  let wishlist = await Wishlist.findOne({
    user: userId,
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: userId,
      products: [data.productId],
    });
  } else {
    const alreadyExists = wishlist.products.some(
      (productId) => productId.toString() === data.productId,
    );

    if (!alreadyExists) {
      wishlist.products.push(new Types.ObjectId(data.productId));
      await wishlist.save();
    }
  }

  return Wishlist.findById(wishlist._id).populate(
    'products',
    'name slug description brand category images isActive',
  );
};

export const getWishlist = async (userId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  const wishlist = await Wishlist.findOne({
    user: userId,
  }).populate('products', 'name slug description brand category images isActive');

  if (!wishlist) {
    return {
      user: userId,
      products: [],
    };
  }

  return wishlist;
};

export const removeFromWishlist = async (userId: string, productId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  if (!Types.ObjectId.isValid(productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  const wishlist = await Wishlist.findOne({
    user: userId,
  });

  if (!wishlist) {
    throw new Error('WISHLIST_NOT_FOUND');
  }

  const productIndex = wishlist.products.findIndex((id) => id.toString() === productId);

  if (productIndex === -1) {
    throw new Error('WISHLIST_PRODUCT_NOT_FOUND');
  }

  wishlist.products.splice(productIndex, 1);

  await wishlist.save();

  return Wishlist.findById(wishlist._id).populate(
    'products',
    'name slug description brand category images isActive',
  );
};

export const clearWishlist = async (userId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  const wishlist = await Wishlist.findOne({
    user: userId,
  });

  if (!wishlist) {
    throw new Error('WISHLIST_NOT_FOUND');
  }

  wishlist.products.splice(0, wishlist.products.length);

  await wishlist.save();

  return wishlist;
};
