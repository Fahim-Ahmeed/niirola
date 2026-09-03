import { Types } from 'mongoose';
import { Cart, Product, ProductVariant } from '../models';
import { AddToCartInput, UpdateCartItemInput } from '../validators/cart.validators';

export const addToCart = async (userId: string, data: AddToCartInput) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  if (!Types.ObjectId.isValid(data.productId)) {
    throw new Error('INVALID_PRODUCT_ID');
  }

  if (!Types.ObjectId.isValid(data.variantId)) {
    throw new Error('INVALID_PRODUCT_VARIANT_ID');
  }

  const [product, variant] = await Promise.all([
    Product.findOne({
      _id: data.productId,
      status: 'active',
    }),

    ProductVariant.findOne({
      _id: data.variantId,
      isActive: true,
    }),
  ]);

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }

  if (!variant) {
    throw new Error('PRODUCT_VARIANT_NOT_FOUND');
  }

  if (variant.product.toString() !== data.productId) {
    throw new Error('PRODUCT_NOT_FOUND_FOR_VARIANT');
  }

  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    if (data.quantity > variant.stockQuantity) {
      throw new Error('INSUFFICIENT_STOCK');
    }

    const newCart = await Cart.create({
      user: userId,
      items: [
        {
          product: data.productId,
          variant: data.variantId,
          quantity: data.quantity,
        },
      ],
    });

    return Cart.findById(newCart._id)
      .populate('items.product', 'name slug images')
      .populate(
        'items.variant',
        'sku price discountPrice stockQuantity attributes images isActive',
      );
  }

  const existingItem = cart.items.find((item) => item.variant.toString() === data.variantId);

  if (existingItem) {
    const newQuantity = existingItem.quantity + data.quantity;

    if (newQuantity > variant.stockQuantity) {
      throw new Error('INSUFFICIENT_STOCK');
    }

    existingItem.quantity = newQuantity;
  } else {
    if (data.quantity > variant.stockQuantity) {
      throw new Error('INSUFFICIENT_STOCK');
    }

    cart.items.push({
      product: data.productId,
      variant: data.variantId,
      quantity: data.quantity,
    });
  }

  await cart.save();

  return Cart.findById(cart._id)
    .populate('items.product', 'name slug images')
    .populate('items.variant', 'sku price discountPrice stockQuantity attributes images isActive');
};

export const getCart = async (userId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  const cart = await Cart.findOne({ user: userId })
    .populate('items.product', 'name slug images status')
    .populate(
      'items.variant',
      'sku price discountPrice stockQuantity attributes images isActive product',
    );

  if (!cart) {
    return {
      user: userId,
      items: [],
    };
  }

  return cart;
};

export const updateCartItem = async (
  userId: string,
  variantId: string,
  data: UpdateCartItemInput,
) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  if (!Types.ObjectId.isValid(variantId)) {
    throw new Error('INVALID_PRODUCT_VARIANT_ID');
  }

  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    throw new Error('CART_NOT_FOUND');
  }

  const item = cart.items.find((cartItem) => cartItem.variant.toString() === variantId);

  if (!item) {
    throw new Error('CART_ITEM_NOT_FOUND');
  }

  const variant = await ProductVariant.findById(variantId);

  if (!variant) {
    throw new Error('PRODUCT_VARIANT_NOT_FOUND');
  }

  if (data.quantity > variant.stockQuantity) {
    throw new Error('INSUFFICIENT_STOCK');
  }

  item.quantity = data.quantity;

  await cart.save();

  return Cart.findById(cart._id)
    .populate('items.product', 'name slug images status')
    .populate('items.variant', 'sku price discountPrice stockQuantity attributes images isActive');
};

export const removeCartItem = async (userId: string, variantId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  if (!Types.ObjectId.isValid(variantId)) {
    throw new Error('INVALID_PRODUCT_VARIANT_ID');
  }

  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    throw new Error('CART_NOT_FOUND');
  }

  const itemExists = cart.items.some((item) => item.variant.toString() === variantId);

  if (!itemExists) {
    throw new Error('CART_ITEM_NOT_FOUND');
  }

  cart.items.pull({ variant: variantId });

  await cart.save();

  return Cart.findById(cart._id)
    .populate('items.product', 'name slug images status')
    .populate('items.variant', 'sku price discountPrice stockQuantity attributes images isActive');
};

export const clearCart = async (userId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    throw new Error('CART_NOT_FOUND');
  }

  cart.items.splice(0, cart.items.length);

  await cart.save();

  return cart;
};
