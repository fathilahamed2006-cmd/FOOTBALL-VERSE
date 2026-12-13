import {
  ALL_JERSEY_SIZES,
  type CartItem,
  type JerseySize,
  type Product,
} from '../types';

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function getSizeStockCount(product: Product, size: JerseySize): number {
  if (!product.availableSizes.includes(size)) return 0;
  const qty = product.sizeStock?.[size];
  return typeof qty === 'number' ? Math.max(0, qty) : 0;
}

export function isSizeAvailable(product: Product, size: JerseySize): boolean {
  return getSizeStockCount(product, size) > 0;
}

export function getInStockSizes(product: Product): JerseySize[] {
  return ALL_JERSEY_SIZES.filter((sz) => isSizeAvailable(product, sz));
}

export function getDefaultDisplaySize(product: Product): JerseySize {
  if (isSizeAvailable(product, 'M')) return 'M';
  const inStock = getInStockSizes(product);
  return inStock[0] || product.availableSizes[0] || 'M';
}

export function getVariantRegularPrice(product: Product, size: JerseySize): number {
  return product.sizePrices[size] ?? product.basePrice;
}

export function getVariantPrice(product: Product, size: JerseySize): number {
  const saleOverride = product.sizeSalePrices?.[size];
  if (typeof saleOverride === 'number') {
    return saleOverride;
  }
  if (typeof product.sizePrices[size] === 'number') {
    return product.sizePrices[size]!;
  }
  if (typeof product.salePrice === 'number') {
    return product.salePrice;
  }
  return product.basePrice;
}

export function getVariantOriginalPrice(
  product: Product,
  size: JerseySize,
): number | undefined {
  const activePrice = getVariantPrice(product, size);
  const regularForSize = product.sizePrices[size];

  // If a size-specific sale price undercuts the size's regular price, strike through the regular price
  if (
    typeof product.sizeSalePrices?.[size] === 'number' &&
    typeof regularForSize === 'number' &&
    regularForSize > activePrice
  ) {
    return regularForSize;
  }

  // Otherwise check product-level originalPrice scaled proportionally or directly if higher
  if (typeof product.originalPrice === 'number' && product.originalPrice > activePrice) {
    const baseDelta = product.basePrice > 0 ? regularForSize ? regularForSize - product.basePrice : 0 : 0;
    const scaledOriginal = product.originalPrice + Math.max(0, baseDelta);
    return scaledOriginal > activePrice ? scaledOriginal : product.originalPrice;
  }

  return undefined;
}

export function getPriceRange(product: Product): { min: number; max: number } {
  const sizesToMeasure = getInStockSizes(product);
  const pool = sizesToMeasure.length > 0 ? sizesToMeasure : product.availableSizes;
  if (pool.length === 0) {
    const fallback = product.salePrice ?? product.basePrice;
    return { min: fallback, max: fallback };
  }
  const prices = pool.map((sz) => getVariantPrice(product, sz));
  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
}

export function formatPriceRange(product: Product): string {
  const { min, max } = getPriceRange(product);
  if (min === max) return formatINR(min);
  return `${formatINR(min)} – ${formatINR(max)}`;
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function calculateCouponDiscount(
  subtotal: number,
  couponCode: string | null,
  hasItems: boolean,
): number {
  if (!hasItems || !couponCode) return 0;
  const rate = couponCode === 'MATCHDAY15' ? 0.15 : couponCode === 'FOOTBALL10' ? 0.1 : 0;
  return Math.round(subtotal * rate);
}

export function calculateOrderTotals(
  items: CartItem[],
  couponCode: string | null,
  freeShippingThreshold: number,
  standardShippingFee = 199,
) {
  const subtotal = calculateCartSubtotal(items);
  const discount = calculateCouponDiscount(subtotal, couponCode, items.length > 0);
  const shippingFee =
    items.length === 0 ? 0 : subtotal >= freeShippingThreshold ? 0 : standardShippingFee;
  const total = Math.max(0, subtotal - discount + shippingFee);

  return {
    subtotal,
    discount,
    shippingFee,
    total,
  };
}
