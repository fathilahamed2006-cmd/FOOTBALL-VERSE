import { useState, type FormEvent } from 'react';
import { Trash2, Truck, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD, PRODUCTS } from '../data/catalog';
import { ALL_JERSEY_SIZES, type JerseySize } from '../types';
import {
  calculateOrderTotals,
  formatINR,
  getVariantPrice,
  isSizeAvailable,
} from '../utils/pricing';
import { SafeImage } from './SafeImage';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    appliedCoupon,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    updateCartItemSize,
    removeCartItem,
    applyCoupon,
    removeCoupon,
  } = useStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const { subtotal, discount, shippingFee, total } = calculateOrderTotals(
    cart,
    appliedCoupon,
    FREE_SHIPPING_THRESHOLD,
  );
  const pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleCouponSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponFeedback(res.message);
  };

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCartDrawerOpen(false);
          }}
          className="fixed inset-0 z-50 flex flex-col justify-end md:flex-row md:justify-end bg-light-scrim/45"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full md:w-[440px] bg-light-surface-container-lowest border-t md:border-t-0 md:border-l border-light-outline-variant rounded-t-lg md:rounded-none p-4 md:p-6 flex flex-col justify-between max-h-[88vh] md:min-h-screen md:max-h-screen"
          >
            {/* Top section */}
            <div className="flex flex-col gap-4 overflow-hidden flex-1">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-3 shrink-0">
                <div className="flex items-baseline gap-1.5">
                  <h2
                    id="cart-drawer-title"
                    className="font-headline text-[22px] leading-[26px] font-bold text-light-on-surface"
                  >
                    Your Bag
                  </h2>
                  <span className="font-mono text-[13px] text-light-on-surface-variant tabular-nums">
                    ({cartCount} {cartCount === 1 ? 'item' : 'items'})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCartDrawerOpen(false)}
                  aria-label="Close bag"
                  className="w-9 h-9 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:border-light-primary transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Free Shipping Progress */}
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded px-3 py-2 flex flex-col gap-1.5 shrink-0">
                <div className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <span className="font-label text-[11px] leading-[14px] font-medium text-light-on-surface">
                    {subtotal >= FREE_SHIPPING_THRESHOLD
                      ? 'Free Express Shipping unlocked on this order'
                      : `Add ${formatINR(FREE_SHIPPING_THRESHOLD - subtotal)} more for Free Express Shipping`}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-light-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-light-primary rounded-full transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Items */}
              <div className="flex flex-col gap-2.5 overflow-y-auto flex-1 pr-0.5">
                {cart.length === 0 ? (
                  <div className="py-10 text-center flex flex-col items-center gap-3">
                    <p className="font-body text-[14px] text-light-on-surface-variant">
                      Your bag is empty.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCartDrawerOpen(false);
                        navigate('/shop');
                      }}
                      className="px-5 py-2.5 bg-light-primary text-light-on-primary rounded font-label text-[12px] font-semibold"
                    >
                      Explore Jerseys
                    </button>
                  </div>
                ) : (
                  cart.map((item, idx) => {
                    const matchedProduct = PRODUCTS.find((p) => p.id === item.productId);
                    const selectableSizes = matchedProduct
                      ? ALL_JERSEY_SIZES.filter((sz) => matchedProduct.availableSizes.includes(sz))
                      : [item.size];

                    return (
                      <div
                        key={`${item.productId}-${item.size}-${item.customName || ''}-${item.customNumber || ''}`}
                        className="flex items-center gap-2.5 border border-light-outline-variant rounded p-2.5"
                      >
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={() => setCartDrawerOpen(false)}
                          className="shrink-0"
                        >
                          <SafeImage
                            src={item.img}
                            alt={item.name}
                            fallbackLabel={item.name}
                            className="w-14 h-16 object-contain bg-light-surface-container-low rounded-[2px] p-1"
                          />
                        </Link>
                        <div className="flex-1 min-w-0 flex flex-col gap-1">
                          <Link
                            to={`/product/${item.slug}`}
                            onClick={() => setCartDrawerOpen(false)}
                            className="font-title text-[14px] font-medium text-light-on-surface hover:text-light-primary truncate"
                          >
                            {item.name}
                          </Link>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <label className="inline-flex items-center gap-1">
                              <span className="sr-only">Change size for {item.name}</span>
                              <select
                                value={item.size}
                                onChange={(e) =>
                                  updateCartItemSize(idx, e.target.value as JerseySize)
                                }
                                aria-label={`Size for ${item.name}`}
                                className="max-w-full px-1.5 py-0.5 bg-light-surface-container-low border border-light-outline-variant rounded-[2px] font-label text-[11px] font-semibold text-light-on-surface focus:border-light-primary focus:outline-none"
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
                                      {sz} — {formatINR(szPrice)}
                                      {!available ? ' (Out)' : ''}
                                    </option>
                                  );
                                })}
                              </select>
                            </label>
                            <span className="font-mono text-[12px] font-semibold text-light-on-surface tabular-nums">
                              {formatINR(item.price * item.qty)}
                            </span>
                          </div>

                          {(item.customName || item.customNumber) && (
                            <span className="font-label text-[11px] text-light-primary">
                              Print: {item.customName || '—'} #{item.customNumber || '—'}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateCartQty(idx, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-7 h-7 rounded-[2px] border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:border-light-primary"
                          >
                            −
                          </button>
                          <span className="font-mono text-[13px] w-5 text-center tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(idx, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-7 h-7 rounded-[2px] border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:border-light-primary"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => removeCartItem(idx)}
                            aria-label={`Remove ${item.name}`}
                            className="w-7 h-7 rounded-[2px] text-light-on-surface-variant hover:text-light-error flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-light-outline-variant pt-3 mt-3 flex flex-col gap-2.5 shrink-0">
              <form onSubmit={handleCouponSubmit} className="flex items-center gap-1.5">
                <label className="flex-1">
                  <span className="sr-only">Coupon code</span>
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon (FOOTBALL10 or MATCHDAY15)"
                    className="w-full px-3 py-2 bg-light-surface-container-low text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant rounded text-[12px] focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  className="px-4 py-2 bg-light-surface-container-low border border-light-outline-variant rounded font-label text-[12px] font-semibold text-light-on-surface hover:border-light-primary transition-colors whitespace-nowrap"
                >
                  Apply
                </button>
              </form>

              {(couponFeedback || appliedCoupon) && (
                <div className="flex items-center justify-between text-[11px] font-label font-medium text-light-primary">
                  <span>{couponFeedback || `${appliedCoupon} active`}</span>
                  {appliedCoupon && (
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        setCouponFeedback(null);
                        setCouponInput('');
                      }}
                      className="underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-1 pt-1">
                <div className="flex items-center justify-between">
                  <span className="font-body text-[12px] text-light-on-surface-variant">
                    Subtotal
                  </span>
                  <span className="font-mono text-[13px] text-light-on-surface tabular-nums">
                    {formatINR(subtotal)}
                  </span>
                </div>
                {appliedCoupon && cart.length > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="font-body text-[12px] text-light-primary">
                      Coupon ({appliedCoupon})
                    </span>
                    <span className="font-mono text-[13px] text-light-primary tabular-nums">
                      −{formatINR(discount)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="font-body text-[12px] text-light-on-surface-variant">
                    Express Shipping
                  </span>
                  <span className="font-mono text-[13px] text-light-primary tabular-nums">
                    {cart.length === 0 ? '₹0' : shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-light-outline-variant">
                  <span className="font-label text-[14px] font-semibold text-light-on-surface">
                    Estimated Total
                  </span>
                  <span className="font-mono text-[14px] font-semibold text-light-on-surface tabular-nums">
                    {formatINR(total)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/cart"
                  onClick={() => setCartDrawerOpen(false)}
                  className="py-3 border border-light-outline-variant rounded text-center font-label text-[13px] font-semibold text-light-on-surface hover:border-light-primary transition-colors"
                >
                  View Bag
                </Link>
                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={() => {
                    setCartDrawerOpen(false);
                    navigate('/checkout');
                  }}
                  className="py-3 bg-light-primary text-light-on-primary rounded hover:bg-light-primary-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-label text-[13px] font-semibold"
                >
                  Checkout
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
