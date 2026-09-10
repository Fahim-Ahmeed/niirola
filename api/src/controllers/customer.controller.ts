import type { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

import { getAdminCustomers, activateCustomer, deactivateCustomer } from '../services/user.service';

import { getCustomerDetails } from '../services/customer.service';

// ------------------------------------
// Admin - Get Customers
// ------------------------------------

export const getAdminCustomersController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const result = await getAdminCustomers({
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      status:
        req.query.status === 'active' ||
        req.query.status === 'inactive' ||
        req.query.status === 'all'
          ? req.query.status
          : undefined,
    });

    res.status(200).json({
      success: true,
      message: 'Customers retrieved successfully',
      data: result,
    });
  } catch (error) {
    console.error('GET ADMIN CUSTOMERS ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve customers',
    });
  }
};

// ------------------------------------
// Admin - Get Customer By ID
// ------------------------------------

export const getAdminCustomerByIdController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const customerId = req.params.id;

    if (typeof customerId !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Invalid customer ID',
      });
      return;
    }

    const result = await getCustomerDetails(customerId);

    res.status(200).json({
      success: true,
      message: 'Customer details retrieved successfully',
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'INVALID_CUSTOMER_ID') {
        res.status(400).json({
          success: false,
          message: 'Invalid customer ID',
        });
        return;
      }

      if (error.message === 'CUSTOMER_NOT_FOUND') {
        res.status(404).json({
          success: false,
          message: 'Customer not found',
        });
        return;
      }
    }

    console.error('GET ADMIN CUSTOMER DETAILS ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve customer details',
    });
  }
};

// ------------------------------------
// Admin - Activate Customer
// ------------------------------------

export const activateCustomerController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const customerId = req.params.id;

    if (typeof customerId !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Invalid customer ID',
      });
      return;
    }

    const customer = await activateCustomer(customerId);

    res.status(200).json({
      success: true,
      message: 'Customer activated successfully',
      data: {
        customer,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'INVALID_CUSTOMER_ID') {
        res.status(400).json({
          success: false,
          message: 'Invalid customer ID',
        });
        return;
      }

      if (error.message === 'CUSTOMER_NOT_FOUND') {
        res.status(404).json({
          success: false,
          message: 'Customer not found',
        });
        return;
      }

      if (error.message === 'CUSTOMER_ALREADY_ACTIVE') {
        res.status(409).json({
          success: false,
          message: 'Customer is already active',
        });
        return;
      }
    }

    console.error('ACTIVATE CUSTOMER ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to activate customer',
    });
  }
};

// ------------------------------------
// Admin - Deactivate Customer
// ------------------------------------

export const deactivateCustomerController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const customerId = req.params.id;

    if (typeof customerId !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Invalid customer ID',
      });
      return;
    }

    const customer = await deactivateCustomer(customerId);

    res.status(200).json({
      success: true,
      message: 'Customer deactivated successfully',
      data: {
        customer,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'INVALID_CUSTOMER_ID') {
        res.status(400).json({
          success: false,
          message: 'Invalid customer ID',
        });
        return;
      }

      if (error.message === 'CUSTOMER_NOT_FOUND') {
        res.status(404).json({
          success: false,
          message: 'Customer not found',
        });
        return;
      }

      if (error.message === 'CUSTOMER_ALREADY_INACTIVE') {
        res.status(409).json({
          success: false,
          message: 'Customer is already inactive',
        });
        return;
      }
    }

    console.error('DEACTIVATE CUSTOMER ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to deactivate customer',
    });
  }
};
