import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { INITIAL_CART_ITEMS, PRODUCTS } from '../data/catalog';
import type {
  CartItem,
  DemoOrderRecord,
  DemoUser,
  JerseySize,
  Product,
} from '../types';
import {
  calculateCartSubtotal,
  calculateCouponDiscount,
  formatINR,
  getVariantPrice,
  isSizeAvailable,
} from '../utils/pricing';

const STORAGE_KEYS = {
  cart: 'fv_cart_v4',
  wishlist: 'fv_wishlist_v1',
  sizes: 'fv_selected_sizes_v2',
  user: 'fv_user_v1',
  orders: 'fv_demo_orders_v1',
  coupon: 'fv_coupon_v1',
};

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export type SplashStage = 'active' | 'exiting' | 'complete';

let documentSplashStage: SplashStage = 'active';
let documentEntrancePlayed = false;

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  appliedCoupon: string | null;
  discountAmount: number;
  wishlistIds: string[];
  selectedSizes: Partial<Record<string, JerseySize>>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  user: DemoUser | null;
  demoOrders: DemoOrderRecord[];
  lastDemoOrder: DemoOrderRecord | null;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  searchOverlayOpen: boolean;
  setSearchOverlayOpen: (open: boolean) => void;
  sizeGuideOpen: boolean;
  setSizeGuideOpen: (open: boolean) => void;
  toastMsg: string | null;
  showToast: (msg: string) => void;
  getSelectedSize: (productId: string) => JerseySize | null;
  setSelectedSize: (productId: string, size: JerseySize) => void;
  toggleWishlist: (productId: string) => void;
  addToBag: (
    product: Product,
    size: JerseySize,
    qty?: number,
    customName?: string,
    customNumber?: string,
  ) => boolean;
  buyNow: (product: Product, size: JerseySize | null, qty?: number) => boolean;
  updateCartQty: (index: number, delta: number) => void;
  updateCartItemSize: (index: number, newSize: JerseySize) => void;
  removeCartItem: (index: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { valid: boolean; message: string };
  removeCoupon: () => void;
  loginDemoUser: (user: DemoUser) => void;
  logoutDemoUser: () => void;
  placeDemoOrder: (order: DemoOrderRecord) => void;
  splashStage: SplashStage;
  setSplashStage: (stage: SplashStage) => void;
  hasPlayedEntrance: boolean;
  markEntrancePlayed: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const stored = readStored<CartItem[]>(STORAGE_KEYS.cart, INITIAL_CART_ITEMS);
    // Keep stored cart item prices & metadata synced to exact variant prices for their selected size
    return stored.map((item) => {
      const matched = PRODUCTS.find((p) => p.id === item.productId);
      if (!matched) return item;
      return {
        ...item,
        slug: matched.slug,
        club: matched.club,
        jerseyVersion: matched.jerseyVersion,
        price: getVariantPrice(matched, item.size),
      };
    });
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStored<string[]>(STORAGE_KEYS.wishlist, ['real-madrid-25-26-home', 'argentina-2026-home']),
  );

  const [selectedSizes, setSelectedSizes] = useState<Partial<Record<string, JerseySize>>>(() =>
    readStored<Partial<Record<string, JerseySize>>>(STORAGE_KEYS.sizes, {}),
  );

  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(() =>
    readStored<string | null>(STORAGE_KEYS.coupon, null),
  );

  const [user, setUser] = useState<DemoUser | null>(() =>
    readStored<DemoUser | null>(STORAGE_KEYS.user, null),
  );

  const [demoOrders, setDemoOrders] = useState<DemoOrderRecord[]>(() =>
    readStored<DemoOrderRecord[]>(STORAGE_KEYS.orders, []),
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchOverlayOpen, setSearchOverlayOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [splashStage, setSplashStageState] = useState<SplashStage>(() => documentSplashStage);
  const [hasPlayedEntrance, setHasPlayedEntrance] = useState<boolean>(
    () => documentEntrancePlayed,
  );

  const setSplashStage = useCallback((stage: SplashStage) => {
    documentSplashStage = stage;
    setSplashStageState(stage);
  }, []);

  const markEntrancePlayed = useCallback(() => {
    documentEntrancePlayed = true;
    setHasPlayedEntrance(true);
  }, []);

  useEffect(() => {
    if (splashStage !== 'exiting' || hasPlayedEntrance) return;
    const timer = window.setTimeout(() => {
      markEntrancePlayed();
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [splashStage, hasPlayedEntrance, markEntrancePlayed]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.sizes, JSON.stringify(selectedSizes));
    } catch {
      // ignore
    }
  }, [selectedSizes]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.coupon, JSON.stringify(appliedCoupon));
    } catch {
      // ignore
    }
  }, [appliedCoupon]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(demoOrders));
    } catch {
      // ignore
    }
  }, [demoOrders]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  const getSelectedSize = (productId: string): JerseySize | null => {
    return selectedSizes[productId] || null;
  };

  const setSelectedSize = (productId: string, size: JerseySize) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return next;
    });
  };

  const addToBag = (
    product: Product,
    size: JerseySize,
    qty = 1,
    customName?: string,
    customNumber?: string,
  ): boolean => {
    if (!isSizeAvailable(product, size)) {
      showToast(`Size ${size} is currently out of stock`);
      return false;
    }

    const variantPrice = getVariantPrice(product, size);
    setSelectedSize(product.id, size);

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.size === size &&
          (item.customName || '') === (customName || '') &&
          (item.customNumber || '') === (customNumber || ''),
      );
      if (idx > -1) {
        return prev.map((item, i) =>
          i === idx ? { ...item, price: variantPrice, qty: item.qty + qty } : item,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.cartName,
          club: product.club,
          jerseyVersion: product.jerseyVersion,
          size,
          price: variantPrice,
          qty,
          img: product.img,
          customName,
          customNumber,
        },
      ];
    });
    showToast(`${product.cartName} (${size}) · ${formatINR(variantPrice)} added to bag`);
    return true;
  };

  const buyNow = (product: Product, size: JerseySize | null, qty = 1): boolean => {
    if (!size || !isSizeAvailable(product, size)) {
      showToast('Please select an available size first');
      return false;
    }

    const variantPrice = getVariantPrice(product, size);
    setSelectedSize(product.id, size);

    setCart((prev) => {
      const existing = prev.find(
        (item) =>
          item.productId === product.id &&
          item.size === size &&
          !item.customName &&
          !item.customNumber,
      );
      if (existing) {
        return prev;
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.cartName,
          club: product.club,
          jerseyVersion: product.jerseyVersion,
          size,
          price: variantPrice,
          qty,
          img: product.img,
        },
      ];
    });
    return true;
  };

  const updateCartQty = (index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === index ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  };

  const updateCartItemSize = (index: number, newSize: JerseySize) => {
    const targetItem = cart[index];
    if (!targetItem || targetItem.size === newSize) return;

    const matchedProduct = PRODUCTS.find((p) => p.id === targetItem.productId);
    if (!matchedProduct) return;

    if (!isSizeAvailable(matchedProduct, newSize)) {
      showToast(`Size ${newSize} is out of stock for ${targetItem.name}`);
      return;
    }

    const newPrice = getVariantPrice(matchedProduct, newSize);
    setSelectedSize(matchedProduct.id, newSize);

    setCart((prev) => {
      const current = prev[index];
      if (!current) return prev;

      const duplicateIdx = prev.findIndex(
        (item, i) =>
          i !== index &&
          item.productId === current.productId &&
          item.size === newSize &&
          (item.customName || '') === (current.customName || '') &&
          (item.customNumber || '') === (current.customNumber || ''),
      );

      if (duplicateIdx > -1) {
        return prev
          .map((item, i) =>
            i === duplicateIdx
              ? { ...item, price: newPrice, qty: item.qty + current.qty }
              : item,
          )
          .filter((_, i) => i !== index);
      }

      return prev.map((item, i) =>
        i === index
          ? {
              ...item,
              size: newSize,
              price: newPrice,
              jerseyVersion: matchedProduct.jerseyVersion,
            }
          : item,
      );
    });

    showToast(`${targetItem.name} updated to Size ${newSize} (${formatINR(newPrice)})`);
  };

  const removeCartItem = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const applyCoupon = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === 'FOOTBALL10') {
      setAppliedCoupon('FOOTBALL10');
      return { valid: true, message: 'FOOTBALL10 applied — 10% off your order' };
    }
    if (normalized === 'MATCHDAY15') {
      setAppliedCoupon('MATCHDAY15');
      return { valid: true, message: 'MATCHDAY15 applied — 15% off your order' };
    }
    setAppliedCoupon(null);
    return { valid: false, message: 'Invalid coupon. Try FOOTBALL10 or MATCHDAY15' };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const loginDemoUser = (newUser: DemoUser) => {
    setUser(newUser);
    showToast(`Signed in as ${newUser.name}`);
  };

  const logoutDemoUser = () => {
    setUser(null);
    showToast('Signed out');
  };

  const placeDemoOrder = (order: DemoOrderRecord) => {
    setDemoOrders((prev) => [order, ...prev]);
    setCart([]);
    setAppliedCoupon(null);
  };

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);
  const cartSubtotal = useMemo(() => calculateCartSubtotal(cart), [cart]);
  const discountAmount = useMemo(
    () => calculateCouponDiscount(cartSubtotal, appliedCoupon, cart.length > 0),
    [cart.length, appliedCoupon, cartSubtotal],
  );

  const value: StoreContextValue = {
    cart,
    cartCount,
    cartSubtotal,
    appliedCoupon,
    discountAmount,
    wishlistIds,
    selectedSizes,
    searchQuery,
    setSearchQuery,
    user,
    demoOrders,
    lastDemoOrder: demoOrders[0] || null,
    cartDrawerOpen,
    setCartDrawerOpen,
    searchOverlayOpen,
    setSearchOverlayOpen,
    sizeGuideOpen,
    setSizeGuideOpen,
    toastMsg,
    showToast,
    getSelectedSize,
    setSelectedSize,
    toggleWishlist,
    addToBag,
    buyNow,
    updateCartQty,
    updateCartItemSize,
    removeCartItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    loginDemoUser,
    logoutDemoUser,
    placeDemoOrder,
    splashStage,
    setSplashStage,
    hasPlayedEntrance,
    markEntrancePlayed,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
