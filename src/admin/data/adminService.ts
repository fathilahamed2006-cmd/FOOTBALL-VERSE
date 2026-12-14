import type {
  AdminCategory,
  AdminCoupon,
  AdminCustomer,
  AdminOrder,
  AdminProduct,
  AdminReview,
  AdminSettings,
} from '../types/admin';
import {
  INITIAL_ADMIN_CATEGORIES,
  INITIAL_ADMIN_COUPONS,
  INITIAL_ADMIN_CUSTOMERS,
  INITIAL_ADMIN_ORDERS,
  INITIAL_ADMIN_PRODUCTS,
  INITIAL_ADMIN_REVIEWS,
  INITIAL_ADMIN_SETTINGS,
} from './mockAdminData';

/**
 * Frontend-only mock service boundary.
 * Backend engineers can replace these synchronous/snapshot methods with real REST/GraphQL/Prisma API calls.
 */
export interface AdminDataService {
  getInitialProducts(): AdminProduct[];
  getInitialCategories(): AdminCategory[];
  getInitialOrders(): AdminOrder[];
  getInitialCustomers(): AdminCustomer[];
  getInitialCoupons(): AdminCoupon[];
  getInitialReviews(): AdminReview[];
  getInitialSettings(): AdminSettings;
}

export const mockAdminService: AdminDataService = {
  getInitialProducts: () => INITIAL_ADMIN_PRODUCTS,
  getInitialCategories: () => INITIAL_ADMIN_CATEGORIES,
  getInitialOrders: () => INITIAL_ADMIN_ORDERS,
  getInitialCustomers: () => INITIAL_ADMIN_CUSTOMERS,
  getInitialCoupons: () => INITIAL_ADMIN_COUPONS,
  getInitialReviews: () => INITIAL_ADMIN_REVIEWS,
  getInitialSettings: () => INITIAL_ADMIN_SETTINGS,
};
