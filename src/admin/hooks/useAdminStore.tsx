import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { JerseySize } from '../../types';
import { mockAdminService } from '../data/adminService';
import {
  getTotalProductStock,
  INITIAL_ADMIN_ACTIVITY,
} from '../data/mockAdminData';
import type {
  AdminActivity,
  AdminCategory,
  AdminCoupon,
  AdminCustomer,
  AdminOrder,
  AdminProduct,
  AdminReview,
  AdminSettings,
  FulfilmentStatus,
  PaymentStatus,
  ReviewStatus,
} from '../types/admin';

interface AdminStoreContextValue {
  products: AdminProduct[];
  categories: AdminCategory[];
  orders: AdminOrder[];
  customers: AdminCustomer[];
  coupons: AdminCoupon[];
  reviews: AdminReview[];
  activities: AdminActivity[];
  settings: AdminSettings;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  toastMsg: string | null;
  notify: (msg: string) => void;

  // Product actions (local frontend state)
  createProduct: (input: Omit<AdminProduct, 'id' | 'sku' | 'updatedAt'>) => void;
  updateProduct: (id: string, input: Omit<AdminProduct, 'id' | 'sku' | 'updatedAt'>) => void;
  deleteProduct: (id: string) => void;

  // Inventory actions
  updateProductStock: (productId: string, sizeStock: Record<JerseySize, number>) => void;

  // Category actions
  createCategory: (input: Omit<AdminCategory, 'id'>) => void;
  updateCategory: (id: string, input: Omit<AdminCategory, 'id'>) => void;
  deleteCategory: (id: string) => void;

  // Order actions
  updateOrderStatus: (
    orderId: string,
    updates: { paymentStatus?: PaymentStatus; fulfilmentStatus?: FulfilmentStatus },
  ) => void;

  // Coupon actions
  createCoupon: (input: Omit<AdminCoupon, 'id' | 'usedCount'>) => void;
  updateCoupon: (id: string, input: Omit<AdminCoupon, 'id' | 'usedCount'>) => void;
  toggleCouponActive: (id: string) => void;
  deleteCoupon: (id: string) => void;

  // Review actions
  updateReviewStatus: (reviewId: string, status: ReviewStatus) => void;

  // Settings actions
  updateSettings: (next: AdminSettings) => void;
}

const AdminStoreContext = createContext<AdminStoreContextValue | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<AdminProduct[]>(() =>
    mockAdminService.getInitialProducts(),
  );
  const [categories, setCategories] = useState<AdminCategory[]>(() =>
    mockAdminService.getInitialCategories(),
  );
  const [orders, setOrders] = useState<AdminOrder[]>(() => mockAdminService.getInitialOrders());
  const [customers] = useState<AdminCustomer[]>(() => mockAdminService.getInitialCustomers());
  const [coupons, setCoupons] = useState<AdminCoupon[]>(() =>
    mockAdminService.getInitialCoupons(),
  );
  const [reviews, setReviews] = useState<AdminReview[]>(() =>
    mockAdminService.getInitialReviews(),
  );
  const [activities, setActivities] = useState<AdminActivity[]>(INITIAL_ADMIN_ACTIVITY);
  const [settings, setSettings] = useState<AdminSettings>(() =>
    mockAdminService.getInitialSettings(),
  );
  const [globalSearch, setGlobalSearch] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const logActivity = useCallback(
    (action: string, target: string, category: AdminActivity['category']) => {
      const entry: AdminActivity = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        actor: settings.adminDisplayName,
        action,
        target,
        timestamp: 'Just now',
        category,
      };
      setActivities((prev) => [entry, ...prev].slice(0, 12));
    },
    [settings.adminDisplayName],
  );

  const createProduct = useCallback(
    (input: Omit<AdminProduct, 'id' | 'sku' | 'updatedAt'>) => {
      const id = `prod-${Date.now()}`;
      const sku = `FV-${String(products.length + 1).padStart(3, '0')}-${input.club
        .slice(0, 3)
        .toUpperCase()}`;
      const next: AdminProduct = {
        ...input,
        id,
        sku,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setProducts((prev) => [next, ...prev]);
      logActivity('Created draft/product record', next.name, 'product');
      notify(`Created "${next.name}" (preview state)`);
    },
    [products.length, logActivity, notify],
  );

  const updateProduct = useCallback(
    (id: string, input: Omit<AdminProduct, 'id' | 'sku' | 'updatedAt'>) => {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, ...input, updatedAt: new Date().toISOString().slice(0, 10) }
            : p,
        ),
      );
      logActivity('Updated product details', input.name, 'product');
      notify(`Saved changes to "${input.name}"`);
    },
    [logActivity, notify],
  );

  const deleteProduct = useCallback(
    (id: string) => {
      const target = products.find((p) => p.id === id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      if (target) {
        logActivity('Removed product from preview list', target.name, 'product');
        notify(`Removed "${target.name}" (preview state)`);
      }
    },
    [products, logActivity, notify],
  );

  const updateProductStock = useCallback(
    (productId: string, sizeStock: Record<JerseySize, number>) => {
      const target = products.find((p) => p.id === productId);
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, sizeStock, updatedAt: new Date().toISOString().slice(0, 10) }
            : p,
        ),
      );
      if (target) {
        const total = getTotalProductStock({ availableSizes: target.availableSizes, sizeStock });
        logActivity('Adjusted inventory levels', `${target.name} (${total} units)`, 'inventory');
        notify(`Updated inventory for "${target.name}"`);
      }
    },
    [products, logActivity, notify],
  );

  const createCategory = useCallback(
    (input: Omit<AdminCategory, 'id'>) => {
      const id = `cat-${Date.now()}`;
      setCategories((prev) => [{ ...input, id }, ...prev]);
      logActivity('Added category', input.name, 'category');
      notify(`Created category "${input.name}"`);
    },
    [logActivity, notify],
  );

  const updateCategory = useCallback(
    (id: string, input: Omit<AdminCategory, 'id'>) => {
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...input, id } : c)));
      logActivity('Updated category', input.name, 'category');
      notify(`Updated "${input.name}"`);
    },
    [logActivity, notify],
  );

  const deleteCategory = useCallback(
    (id: string) => {
      const target = categories.find((c) => c.id === id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      if (target) {
        logActivity('Deleted category', target.name, 'category');
        notify(`Removed "${target.name}"`);
      }
    },
    [categories, logActivity, notify],
  );

  const updateOrderStatus = useCallback(
    (
      orderId: string,
      updates: { paymentStatus?: PaymentStatus; fulfilmentStatus?: FulfilmentStatus },
    ) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                paymentStatus: updates.paymentStatus ?? o.paymentStatus,
                fulfilmentStatus: updates.fulfilmentStatus ?? o.fulfilmentStatus,
              }
            : o,
        ),
      );
      const summary = [
        updates.paymentStatus ? `Payment: ${updates.paymentStatus}` : null,
        updates.fulfilmentStatus ? `Fulfilment: ${updates.fulfilmentStatus}` : null,
      ]
        .filter(Boolean)
        .join(' · ');
      logActivity('Updated order status', `${orderId} (${summary})`, 'order');
      notify(`Updated ${orderId}`);
    },
    [logActivity, notify],
  );

  const createCoupon = useCallback(
    (input: Omit<AdminCoupon, 'id' | 'usedCount'>) => {
      const id = `cpn-${Date.now()}`;
      setCoupons((prev) => [{ ...input, id, usedCount: 0 }, ...prev]);
      logActivity('Created coupon', input.code, 'coupon');
      notify(`Created coupon ${input.code}`);
    },
    [logActivity, notify],
  );

  const updateCoupon = useCallback(
    (id: string, input: Omit<AdminCoupon, 'id' | 'usedCount'>) => {
      setCoupons((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...input } : c)),
      );
      logActivity('Updated coupon', input.code, 'coupon');
      notify(`Updated coupon ${input.code}`);
    },
    [logActivity, notify],
  );

  const toggleCouponActive = useCallback(
    (id: string) => {
      const target = coupons.find((c) => c.id === id);
      setCoupons((prev) =>
        prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)),
      );
      if (target) {
        logActivity(
          target.active ? 'Deactivated coupon' : 'Activated coupon',
          target.code,
          'coupon',
        );
        notify(`${target.code} ${target.active ? 'deactivated' : 'activated'}`);
      }
    },
    [coupons, logActivity, notify],
  );

  const deleteCoupon = useCallback(
    (id: string) => {
      const target = coupons.find((c) => c.id === id);
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      if (target) {
        logActivity('Deleted coupon', target.code, 'coupon');
        notify(`Deleted coupon ${target.code}`);
      }
    },
    [coupons, logActivity, notify],
  );

  const updateReviewStatus = useCallback(
    (reviewId: string, status: ReviewStatus) => {
      const target = reviews.find((r) => r.id === reviewId);
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, status } : r)));
      if (target) {
        logActivity(`Marked review ${status.toLowerCase()}`, target.productName, 'review');
        notify(`Review ${status.toLowerCase()}`);
      }
    },
    [reviews, logActivity, notify],
  );

  const updateSettings = useCallback(
    (next: AdminSettings) => {
      setSettings(next);
      logActivity('Updated admin preferences', 'Store & workspace settings', 'settings');
      notify('Settings saved to local session preview');
    },
    [logActivity, notify],
  );

  const value = useMemo<AdminStoreContextValue>(
    () => ({
      products,
      categories,
      orders,
      customers,
      coupons,
      reviews,
      activities,
      settings,
      globalSearch,
      setGlobalSearch,
      toastMsg,
      notify,
      createProduct,
      updateProduct,
      deleteProduct,
      updateProductStock,
      createCategory,
      updateCategory,
      deleteCategory,
      updateOrderStatus,
      createCoupon,
      updateCoupon,
      toggleCouponActive,
      deleteCoupon,
      updateReviewStatus,
      updateSettings,
    }),
    [
      products,
      categories,
      orders,
      customers,
      coupons,
      reviews,
      activities,
      settings,
      globalSearch,
      toastMsg,
      notify,
      createProduct,
      updateProduct,
      deleteProduct,
      updateProductStock,
      createCategory,
      updateCategory,
      deleteCategory,
      updateOrderStatus,
      createCoupon,
      updateCoupon,
      toggleCouponActive,
      deleteCoupon,
      updateReviewStatus,
      updateSettings,
    ],
  );

  return <AdminStoreContext.Provider value={value}>{children}</AdminStoreContext.Provider>;
}

export function useAdminStore() {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) throw new Error('useAdminStore must be used within AdminProvider');
  return ctx;
}
