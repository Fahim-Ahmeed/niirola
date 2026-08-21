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
     * 1. Get current user's cart
     */
    const cart = await Cart.findOne({
      user: userId,
    }).session(session);

    if (!cart || cart.items.length === 0) {
      throw new Error('CART_EMPTY');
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

    for (const cartItem of cart.items) {
      /*
       * Product validation
       */
      const product = await Product.findOne({
        _id: cartItem.product,
        isActive: true,
      }).session(session);

      if (!product) {
        throw new Error('PRODUCT_NOT_FOUND');
      }

      /*
       * Variant validation
       */
      const variant = await ProductVariant.findOne({
        _id: cartItem.variant,
        product: product._id,
        isActive: true,
      }).session(session);

      if (!variant) {
        throw new Error('PRODUCT_VARIANT_NOT_FOUND');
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
      if (variant.stockQuantity < cartItem.quantity) {
        throw new Error('INSUFFICIENT_STOCK');
      }

      /*
       * Current selling price
       */
      const sellingPrice = variant.discountPrice != null ? variant.discountPrice : variant.price;

      const itemTotal = sellingPrice * cartItem.quantity;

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
        quantity: cartItem.quantity,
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
