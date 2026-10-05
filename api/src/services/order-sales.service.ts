import {
  Types,
  type ClientSession,
  type HydratedDocument,
} from 'mongoose';

import { Product } from '../models';
import type { OrderDocument } from '../models/order.model';

type HydratedOrderDocument = HydratedDocument<OrderDocument>;

/**
 * ============================================================
 * FINALIZE DELIVERED ORDER SALES
 * ============================================================
 *
 * This function converts a delivered order into product-level
 * sales counters used by storefront merchandising.
 *
 * Rules:
 *
 * PRODUCT:
 *   product sold count += item.quantity
 *
 * BUNDLE:
 *   component product sold count +=
 *   component.quantity × bundle item.quantity
 *
 * Idempotency:
 *   salesFinalizedAt prevents the same order from being
 *   counted more than once.
 *
 * IMPORTANT:
 *   The caller must provide the existing transaction session.
 *   This function intentionally does NOT create its own session
 *   or transaction.
 * ============================================================
 */

export const finalizeDeliveredOrderSales = async (
  order: HydratedOrderDocument,
  session: ClientSession,
) => {
  /**
   * ----------------------------------------------------------
   * IDEMPOTENCY
   * ----------------------------------------------------------
   *
   * If sales were already finalized for this order, there is
   * nothing left to do.
   */

  if (order.salesFinalizedAt) {
    return;
  }

  /**
   * ----------------------------------------------------------
   * BUILD PRODUCT SALES MAP
   * ----------------------------------------------------------
   *
   * One order can contain:
   *
   * - multiple PRODUCT items for the same product
   * - multiple BUNDLE items containing the same product
   *
   * Therefore we aggregate everything before touching Product.
   */

  const productSales = new Map<string, number>();

  for (const item of order.items) {
    /**
     * --------------------------------------------------------
     * PRODUCT ITEM
     * --------------------------------------------------------
     */

 const isProductItem =
  item.type === 'PRODUCT' ||
  (!item.type && item.product);

if (isProductItem) {
  if (!item.product) {
    throw new Error('INVALID_PRODUCT_ORDER_ITEM');
  }

  if (item.quantity <= 0) {
    throw new Error('INVALID_PRODUCT_ORDER_QUANTITY');
  }

  const productId = item.product.toString();

  productSales.set(
    productId,
    (productSales.get(productId) ?? 0) + item.quantity,
  );

  continue;
}

    /**
     * --------------------------------------------------------
     * BUNDLE ITEM
     * --------------------------------------------------------
     */

    if (item.type === 'BUNDLE') {
      if (!item.components || item.components.length === 0) {
        throw new Error('INVALID_BUNDLE_ORDER_ITEM');
      }

      if (item.quantity <= 0) {
        throw new Error('INVALID_BUNDLE_ORDER_QUANTITY');
      }

      for (const component of item.components) {
        if (!component.product) {
          throw new Error('INVALID_BUNDLE_COMPONENT_PRODUCT');
        }

        if (component.quantity <= 0) {
          throw new Error('INVALID_BUNDLE_COMPONENT_QUANTITY');
        }

        const productId = component.product.toString();

        const soldQuantity =
          component.quantity * item.quantity;

        productSales.set(
          productId,
          (productSales.get(productId) ?? 0) + soldQuantity,
        );
      }
    }
  }

  /**
   * ----------------------------------------------------------
   * UPDATE PRODUCT SALES
   * ----------------------------------------------------------
   *
   * All product increments use the same transaction session.
   */

  const operations = Array.from(productSales.entries()).map(
    ([productId, quantity]) => ({
      updateOne: {
        filter: {
          _id: new Types.ObjectId(productId),
        },
        update: {
          $inc: {
            soldCount: quantity,
          },
        },
      },
    }),
  );

  if (operations.length > 0) {
    await Product.bulkWrite(operations, {
      session,
    });
  }

  /**
   * ----------------------------------------------------------
   * MARK ORDER AS FINALIZED
   * ----------------------------------------------------------
   *
   * This happens in the same transaction as the Product updates.
   *
   * Therefore:
   *
   * Product increment succeeds
   *        +
   * salesFinalizedAt is saved
   *
   * or neither is committed.
   */

  order.salesFinalizedAt = new Date();
};