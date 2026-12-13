import { useState, type FormEvent } from 'react';
import { ArrowRight, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD, PRODUCTS } from '../data/catalog';
import { ALL_JERSEY_SIZES, type JerseySize } from '../types';
import {
  calculateOrderTotals,
  formatINR,
  getVariantPrice,
  isSizeAvailable,
} from '../utils/pricing';

export function CartPage() {
  const {
    cart,
    cartCount,
    appliedCoupon,
    updateCartQty,
    updateCartItemSize,
    removeCartItem,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  const { subtotal, discount, shippingFee, total } = calculateOrderTotals(
    cart,
    appliedCoupon,
    FREE_SHIPPING_THRESHOLD,
  );
  const pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleApplyCoupon = (e: FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponMessage(res.message);
  };

  return (
    <main className="flex-1 px-4 md:px-12 py-6 md:py-10">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-light-outline-variant pb-4">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[12px] text-light-on-surface-variant mb-1.5"
            >
              <Link to="/" className="hover:text-light-primary">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-light-on-surface font-medium">Shopping Bag</span>
            </nav>
            <h1 className="font-headline text-[32px] md:text-[44px] leading-[34px] md:leading-[46px] font-bold text-light-on-surface uppercase">
              Shopping Bag
            </h1>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="font-label text-[12px] font-semibold text-light-on-surface-variant hover:text-light-error self-start md:self-auto"
            >
              Clear Bag
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-10 text-center flex flex-col items-center gap-3">
            <ShoppingBag className="w-8 h-8 text-light-on-surface-variant" aria-hidden="true" />
            <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
              Your shopping bag is empty
            </h2>
            <p className="font-body text-[13px] text-light-on-surface-variant max-w-md">
              Add club, national team, retro, or kit sets to review size pricing and coupon savings.
            </p>
            <Link
              to="/shop"
              className="mt-1 px-6 py-2.5 bg-light-primary text-light-on-primary rounded font-label text-[13px] font-semibold hover:bg-light-primary-container transition-colors"
            >
              Shop All Jerseys
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              {/* Free Shipping Progress */}
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    {subtotal >= FREE_SHIPPING_THRESHOLD
                      ? 'Free Express Pan-India Shipping unlocked on this order'
                      : `Add ${formatINR(FREE_SHIPPING_THRESHOLD - subtotal)} more to unlock Free Express Shipping`}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-light-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-light-primary rounded-full transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {cart.map((item, idx) => {
                  const matchedProduct = PRODUCTS.find((p) => p.id === item.productId);
                  const selectableSizes = matchedProduct
                    ? ALL_JERSEY_SIZES.filter((sz) => matchedProduct.availableSizes.includes(sz))
                    : [item.size];

                  return (
                    <article
                      key={`${item.productId}-${item.size}-${item.customName || ''}-${item.customNumber || ''}`}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3 md:p-4 flex items-center gap-3 md:gap-4"
                    >
                      <Link to={`/product/${item.slug}`} className="shrink-0">
                        <SafeImage
                          src={item.img}
                          alt={item.name}
                          fallbackLabel={item.name}
                          className="w-20 h-24 md:w-24 md:h-28 object-contain bg-light-surface-container-low rounded p-1.5"
                        />
                      </Link>

                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <span className="font-label text-[11px] font-semibold text-light-primary uppercase">
                          {item.club} · {item.jerseyVersion}
                        </span>
                        <Link
                          to={`/product/${item.slug}`}
                          className="font-title text-[15px] md:text-[16px] font-semibold text-light-on-surface hover:text-light-primary truncate"
                        >
                          {item.name}
                        </Link>
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <label className="inline-flex items-center gap-1.5">
                            <span className="font-label text-[12px] text-light-on-surface-variant">
                              Size:
                            </span>
                            <select
                              value={item.size}
                              onChange={(e) =>
                                updateCartItemSize(idx, e.target.value as JerseySize)
                              }
                              aria-label={`Change size for ${item.name}`}
                              className="max-w-full px-2 py-1 bg-light-surface-container-low border border-light-outline-variant rounded text-[12px] font-label font-semibold text-light-on-surface focus:border-light-primary focus:outline-none"
                            >
                              {selectableSizes.map((sz) => {
                                const available = matchedProduct
                                  ? isSizeAvailable(matchedProduct, sz)
                                  : true;
                                const szPrice = matchedProduct
                                  ? getVariantPrice(matchedProduct, sz)
                                  : item.price;
                                return (
                                  <option key={sz} value={sz} disabled={!available}>
                                    {sz} ({formatINR(szPrice)}
                                    {!available ? ' · Out of stock' : ''})
                                  </option>
                                );
                              })}
                            </select>
                          </label>
                          <span className="font-label text-[12px] text-light-on-surface-variant tabular-nums">
                            Unit: {formatINR(item.price)}
                          </span>
                        </div>
                        {(item.customName || item.customNumber) && (
                          <span className="font-label text-[11px] text-light-primary font-medium">
                            Personalization: {item.customName || '—'} #{item.customNumber || '—'}
                          </span>
                        )}

                        <div className="flex items-center gap-3 pt-2">
                          <div className="inline-flex items-center border border-light-outline-variant rounded">
                            <button
                              type="button"
                              onClick={() => updateCartQty(idx, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="w-8 h-8 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                            >
                              −
                            </button>
                            <span className="w-7 text-center font-mono text-[13px] tabular-nums">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(idx, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="w-8 h-8 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeCartItem(idx)}
                            aria-label={`Remove ${item.name}`}
                            className="inline-flex items-center gap-1 text-[12px] font-label text-light-on-surface-variant hover:text-light-error"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-right shrink-0 self-start">
                        <span className="font-mono text-[15px] font-bold text-light-on-surface tabular-nums">
                          {formatINR(item.price * item.qty)}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Summary Column */}
            <aside className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4 lg:sticky lg:top-24">
              <h2 className="font-headline text-[22px] font-bold text-light-on-surface border-b border-light-outline-variant pb-3">
                Order Summary ({cartCount} {cartCount === 1 ? 'item' : 'items'})
              </h2>

              <form onSubmit={handleApplyCoupon} className="flex items-center gap-2">
                <label className="flex-1">
                  <span className="sr-only">Coupon code</span>
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon (FOOTBALL10)"
                    className="w-full px-3 py-2 bg-light-surface-container-low border border-light-outline-variant rounded text-[13px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  className="px-4 py-2 border border-light-outline-variant bg-light-surface-container-low rounded font-label text-[12px] font-semibold text-light-on-surface hover:border-light-primary"
                >
                  Apply
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-light-on-surface-variant">
                <span>Try:</span>
                <button
                  type="button"
                  onClick={() => {
                    setCouponInput('FOOTBALL10');
                    const res = applyCoupon('FOOTBALL10');
                    setCouponMessage(res.message);
                  }}
                  className="underline hover:text-light-primary"
                >
                  FOOTBALL10 (10%)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCouponInput('MATCHDAY15');
                    const res = applyCoupon('MATCHDAY15');
                    setCouponMessage(res.message);
                  }}
                  className="underline hover:text-light-primary"
                >
                  MATCHDAY15 (15%)
                </button>
              </div>

              {(couponMessage || appliedCoupon) && (
                <div className="flex items-center justify-between text-[12px] font-label font-medium text-light-primary bg-light-surface-container-low border border-light-outline-variant rounded px-3 py-2">
                  <span>{couponMessage || `${appliedCoupon} applied`}</span>
                  {appliedCoupon && (
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        setCouponMessage(null);
                        setCouponInput('');
                      }}
                      className="underline ml-2"
                    >
                      Remove
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-3 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="text-light-on-surface-variant">Subtotal</span>
                  <span className="font-mono tabular-nums">{formatINR(subtotal)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex items-center justify-between text-light-primary">
                    <span>Discount ({appliedCoupon})</span>
                    <span className="font-mono tabular-nums">−{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-light-on-surface-variant">Express Shipping</span>
                  <span className="font-mono text-light-primary tabular-nums">
                    {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-light-outline-variant pt-3 mt-1">
                  <span className="font-label text-[14px] font-bold text-light-on-surface">
                    Total
                  </span>
                  <span className="font-mono text-[18px] font-bold text-light-on-surface tabular-nums">
                    {formatINR(total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-3 bg-light-primary text-light-on-primary rounded hover:bg-light-primary-container transition-colors font-label text-[14px] font-semibold inline-flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <Link
                to="/shop"
                className="text-center font-label text-[12px] font-semibold text-light-primary hover:underline"
              >
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
