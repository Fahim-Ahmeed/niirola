import type { OrderDocument } from '../../../models/order.model';
import type { CreateShipmentPayload } from '../shipping-provider';

interface ShipmentProductData {
  productId: string;
  variantId: string;

  name: string;
  sku: string;

  weight: number;
}

interface BuildShipmentPayloadOptions {
  order: OrderDocument;

  products: ShipmentProductData[];

  isCOD: boolean;
}

export function buildShipmentPayload(options: BuildShipmentPayloadOptions): CreateShipmentPayload {
  const { order, products, isCOD } = options;

  const productMap = new Map<string, ShipmentProductData>(
    products.map((product) => [`${product.productId}:${product.variantId}`, product]),
  );

  const items: CreateShipmentPayload['items'] = [];

  let weight = 0;

  for (const item of order.items) {
    /* =====================================================
     * PRODUCT ORDER ITEM
     * ===================================================== */

    if (item.type === 'PRODUCT') {
      if (!item.product || !item.variant) {
        throw new Error(`Product/variant data missing for order item ${item.sku}`);
      }

      const product = productMap.get(`${item.product.toString()}:${item.variant.toString()}`);

      if (!product) {
        throw new Error(`Product/variant data not found for order item ${item.sku}`);
      }

      items.push({
        name: item.name,
        sku: item.sku,
        quantity: item.quantity,
        unitPrice: item.price,
      });

      weight += product.weight * item.quantity;

      continue;
    }

    /* =====================================================
     * BUNDLE ORDER ITEM
     *
     * Bundle is sent as one commercial shipment item.
     * Parcel weight is calculated from immutable component
     * snapshots stored on the order.
     * ===================================================== */

    if (item.type === 'BUNDLE') {
      items.push({
        name: item.name,
        sku: item.sku,
        quantity: item.quantity,
        unitPrice: item.price,
      });

      for (const component of item.components) {
        weight += component.weight * component.quantity * item.quantity;
      }

      continue;
    }

    throw new Error(`Unsupported order item type for order item ${item.sku}`);
  }

  if (items.length === 0) {
    throw new Error('Order must contain at least one shipment item');
  }

  if (weight <= 0) {
    throw new Error('Order parcel weight must be greater than 0');
  }

  const recipientName = [order.shippingAddress.firstName, order.shippingAddress.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();

  if (!recipientName) {
    throw new Error('Recipient name is required');
  }

  return {
    orderId: order._id.toString(),

    recipient: {
      name: recipientName,

      phone: order.shippingAddress.phone,

      division: order.shippingAddress.division.toString(),

      district: order.shippingAddress.district.toString(),

      area: order.shippingAddress.area?.toString() ?? '',

      addressLine: order.shippingAddress.addressLine,

      postalCode: order.shippingAddress.postalCode ?? undefined,
    },

    items,

    amount: order.totalAmount,

    weight,

    isCOD,

    reference: order._id.toString(),
  };
}
