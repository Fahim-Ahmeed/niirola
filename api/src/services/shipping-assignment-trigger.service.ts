import { isAutomaticShippingAssignmentEnabled } from './shipping/shipping-assignment/shipping-assignment-settings.service';
import { assignShipmentAutomatically } from './shipping/shipping-assignment/shipping-assignment.service';

export const triggerShippingAssignmentAfterOrderConfirmation = async (orderId: string) => {
  try {
    const isAutoAssignmentEnabled = await isAutomaticShippingAssignmentEnabled();

    if (!isAutoAssignmentEnabled) {
      return {
        triggered: false,
        success: true,
        reason: 'AUTO_ASSIGNMENT_DISABLED' as const,
      };
    }

    const result = await assignShipmentAutomatically(orderId);

    return {
      triggered: true,
      success: true,
      result,
    };
  } catch (error) {
    /**
     * Order confirmation/payment has already been committed.
     *
     * Automatic shipment assignment must never rollback or
     * fail the already-committed order/payment operation.
     *
     * The order remains confirmed and can be handled through
     * manual shipment assignment or retry.
     */
    console.error('[ShippingAssignment] Automatic shipment assignment failed', {
      orderId,
      error,
    });

    return {
      triggered: true,
      success: false,
      error,
    };
  }
};
