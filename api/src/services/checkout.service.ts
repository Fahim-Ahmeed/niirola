import mongoose, { Types } from 'mongoose';

import { Address, Cart, Order, Product, ProductVariant } from '../models';

import { resolveShippingZone } from './shipping.service';

import { CheckoutInput } from '../validators/checkout.validators';

export const checkout = async (userId: string, data: CheckoutInput) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('INVALID_USER_ID');
  }

  if (!Types.ObjectId.isValid(data.addressId)) {
    throw new Error('INVALID_ADDRESS_ID');
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    /*
     * 1. Resolve checkout items
     *
     * Two possible sources:
     *
     * A. Buy Now
     *    - productId
     *    - variantId
     *    - quantity
     *
     * B. Cart Checkout
     *    - current user's cart items
     */

    let checkoutItems: Array<{
      product: string | Types.ObjectId;
      variant: string | Types.ObjectId;
      quantity: number;
    }>;

    if (data.buyNow) {
      /*
       * Buy Now checkout
       *
       * IMPORTANT:
       * - Cart is NOT accessed.
       * - Product/variant/price will be verified from DB.
       * - Frontend price is never trusted.
       */

      checkoutItems = [
        {
          product: data.buyNow.productId,
          variant: data.buyNow.variantId,
          quantity: data.buyNow.quantity,
        },
      ];
    } else {
      /*
       * Cart checkout
       */

      const cart = await Cart.findOne({
        user: userId,
      }).session(session);

      if (!cart || cart.items.length === 0) {
        throw new Error('CART_EMPTY');
      }

      checkoutItems = cart.items.map((cartItem) => ({
        product: cartItem.product,
        variant: cartItem.variant,
        quantity: cartItem.quantity,
      }));
    }

    /*
     * 2. Get address and verify ownership
     */

    const address = await Address.findOne({
      _id: data.addressId,
      user: userId,
    }).session(session);

    if (!address) {
      throw new Error('ADDRESS_NOT_FOUND');
    }

    /*
     * 3. Resolve shipping zone
     */

    const shippingZone = await resolveShippingZone({
      division: address.division,
      district: address.district,
      area: address.area,
    });

    /*
     * 4. Prepare order items
     */

    const orderItems = [];

    let subtotal = 0;

    for (const checkoutItem of checkoutItems) {
      /*
       * Product validation
       */

      const product = await Product.findOne({
        _id: checkoutItem.product,
        status: 'active',
      }).session(session);

      if (!product) {
        throw new Error('PRODUCT_NOT_FOUND');
      }

      /*
       * Variant validation
       */

      const variant = await ProductVariant.findOne({
        _id: checkoutItem.variant,
        product: product._id,
        isActive: true,
      }).session(session);

      if (!variant) {
        throw new Error('PRODUCT_VARIANT_NOT_FOUND');
      }

      /*
       * Quantity validation
       *
       * Extra defensive check at service level.
       */

      if (!Number.isInteger(checkoutItem.quantity) || checkoutItem.quantity < 1) {
        throw new Error('INVALID_QUANTITY');
      }

      /*
       * Stock availability check
       *
       * IMPORTANT:
       * We DO NOT deduct stock here.
       *
       * Actual stock deduction will happen only
       * after successful and verified payment.
       */

      if (variant.stockQuantity < checkoutItem.quantity) {
        throw new Error('INSUFFICIENT_STOCK');
      }

      /*
       * Current selling price
       *
       * IMPORTANT:
       * Price comes from database.
       *
       * Frontend price is never trusted.
       */

      const sellingPrice = variant.discountPrice != null ? variant.discountPrice : variant.price;

      const itemTotal = sellingPrice * checkoutItem.quantity;

      subtotal += itemTotal;

      /*
       * Store price snapshot inside order.
       */

      orderItems.push({
        product: product._id,
        variant: variant._id,
        name: product.name,
        sku: variant.sku,
        price: sellingPrice,
        quantity: checkoutItem.quantity,
      });
    }

    /*
     * 5. Calculate shipping
     */

    const deliveryCharge = shippingZone.deliveryCharge;

    const totalAmount = subtotal + deliveryCharge;

    /*
     * 6. Create pending order
     *
     * IMPORTANT:
     * - Stock is NOT deducted.
     * - Cart is NOT cleared.
     * - Order remains pending.
     */

    const [order] = await Order.create(
      [
        {
          user: userId,

          items: orderItems,

          shippingAddress: {
            firstName: address.firstName,
            lastName: address.lastName,
            email: address.email,
            phone: address.phone,
            division: address.division,
            district: address.district,
            area: address.area,
            addressLine: address.addressLine,
            postalCode: address.postalCode,
          },

          shippingZone: shippingZone.type,

          deliveryCharge,

          estimatedDeliveryDays: shippingZone.estimatedDeliveryDays,

          subtotal,

          totalAmount,

          status: 'pending',

          /*
           * Initial order tracking event
           */

          trackingHistory: [
            {
              status: 'pending',
              note: 'Order placed successfully.',
              timestamp: new Date(),
              updatedBy: null,
              source: 'SYSTEM',
            },
          ],
        },
      ],
      {
        session,
      },
    );

    /*
     * 7. Commit transaction
     *
     * At this point:
     * - Order created
     * - Stock unchanged
     * - Cart unchanged
     */

    await session.commitTransaction();

    return order;
  } catch (error) {
    /*
     * If anything fails:
     * - Order creation rolls back
     * - No stock was deducted
     * - Cart remains unchanged
     */

    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};
