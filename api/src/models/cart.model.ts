import { model, Schema, Types } from 'mongoose';

/*
 * ============================================================
 * CART ITEM
 * ============================================================
 *
 * A cart can contain two types of sellable items:
 *
 * PRODUCT
 *   → Product + ProductVariant
 *
 * BUNDLE
 *   → Bundle
 *
 * Price is intentionally NOT stored in Cart.
 * Checkout always uses the current server-side price.
 * ============================================================
 */

const cartItemSchema = new Schema(
  {
    type: {
      type: String,
      enum: ['PRODUCT', 'BUNDLE'],
      required: true,
    },

    /*
     * --------------------------------------------------------
     * PRODUCT REFERENCE
     * --------------------------------------------------------
     *
     * Required when type === PRODUCT.
     */

    product: {
      type: Types.ObjectId,
      ref: 'Product',
    },

    variant: {
      type: Types.ObjectId,
      ref: 'ProductVariant',
    },

    /*
     * --------------------------------------------------------
     * BUNDLE REFERENCE
     * --------------------------------------------------------
     *
     * Required when type === BUNDLE.
     */

    bundle: {
      type: Types.ObjectId,
      ref: 'Bundle',
    },

    /*
     * --------------------------------------------------------
     * QUANTITY
     * --------------------------------------------------------
     */

    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
  },
  {
    _id: false,
  },
);

/*
 * ============================================================
 * CART
 * ============================================================
 */

const cartSchema = new Schema(
  {
    user: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },

    items: {
      type: [cartItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

/*
 * ============================================================
 * CART ITEM VALIDATION
 * ============================================================
 *
 * We keep these as Mongoose document-level validation rules.
 *
 * PRODUCT:
 *   product + variant required
 *   bundle must not exist
 *
 * BUNDLE:
 *   bundle required
 *   product + variant must not exist
 *
 * ============================================================
 */

cartItemSchema.pre('validate', function () {
  if (this.type === 'PRODUCT') {
    if (!this.product) {
      this.invalidate('product', 'Product is required for a product cart item');
    }

    if (!this.variant) {
      this.invalidate('variant', 'Variant is required for a product cart item');
    }

    if (this.bundle) {
      this.invalidate('bundle', 'Bundle is not allowed for a product cart item');
    }
  }

  if (this.type === 'BUNDLE') {
    if (!this.bundle) {
      this.invalidate('bundle', 'Bundle is required for a bundle cart item');
    }

    if (this.product) {
      this.invalidate('product', 'Product is not allowed for a bundle cart item');
    }

    if (this.variant) {
      this.invalidate('variant', 'Variant is not allowed for a bundle cart item');
    }
  }
});

/*
 * ============================================================
 * MODEL
 * ============================================================
 */

export const Cart = model('Cart', cartSchema);
