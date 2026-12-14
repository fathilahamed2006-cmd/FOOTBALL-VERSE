import type { JerseySize, JerseyVersion, KitType, ProductCategory } from '../../types';

export type AdminPublicationStatus = 'Published' | 'Draft';
export type AdminStockLevel = 'In Stock' | 'Low Stock' | 'Out of Stock';

export interface AdminProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: ProductCategory;
  club: string;
  season: string;
  kitType: KitType;
  jerseyVersion: JerseyVersion;
  availableSizes: JerseySize[];
  sizeStock: Record<JerseySize, number>;
  img: string;
  gallery: string[];
  featured: boolean;
  status: AdminPublicationStatus;
  sku: string;
  updatedAt: string;
}

export type CategoryGroup =
  | 'Football Clubs'
  | 'National Teams'
  | 'Jersey Collections'
  | 'Retro Collections'
  | 'Featured Collections';

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  group: CategoryGroup;
  description: string;
  itemCount: number;
  featured: boolean;
  status: 'Active' | 'Hidden';
}

export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded';
export type FulfilmentStatus = 'Processing' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface AdminOrderItem {
  productId: string;
  productName: string;
  club: string;
  size: JerseySize;
  qty: number;
  unitPrice: number;
  img: string;
}

export interface AdminOrder {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  date: string;
  items: AdminOrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: 'UPI' | 'Card' | 'COD';
  paymentStatus: PaymentStatus;
  fulfilmentStatus: FulfilmentStatus;
}

export type CustomerStatus = 'Active' | 'VIP' | 'Inactive';

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  joinedAt: string;
  totalOrders: number;
  totalSpent: number;
  status: CustomerStatus;
}

export type DiscountType = 'percentage' | 'fixed';

export interface AdminCoupon {
  id: string;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
  active: boolean;
}

export type ReviewStatus = 'Pending' | 'Approved' | 'Rejected';

export interface AdminReview {
  id: string;
  customerName: string;
  productId: string;
  productName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  content: string;
  date: string;
  status: ReviewStatus;
}

export interface AdminActivity {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  category: 'product' | 'order' | 'inventory' | 'coupon' | 'review' | 'category' | 'settings';
}

export interface RevenuePoint {
  label: string;
  revenue: number;
  orders: number;
}

export interface CategorySalesPoint {
  category: string;
  units: number;
  revenue: number;
}

export interface AdminSettings {
  storeName: string;
  storeTagline: string;
  announcementText: string;
  brandAccentHex: string;
  contactEmail: string;
  contactPhone: string;
  supportHours: string;
  storeAddress: string;
  currencyCode: 'INR';
  currencySymbol: '₹';
  freeShippingThreshold: number;
  lowStockThreshold: number;
  adminDisplayName: string;
  adminRoleLabel: string;
  adminEmail: string;
  compactTables: boolean;
  notifyNewOrders: boolean;
  notifyLowStock: boolean;
  notifyPendingReviews: boolean;
}

export type SortDirection = 'asc' | 'desc';
