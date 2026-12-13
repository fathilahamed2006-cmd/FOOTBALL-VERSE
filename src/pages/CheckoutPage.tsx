import { useState, type FormEvent } from 'react';
import { Info, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD } from '../data/catalog';
import type { DemoOrderRecord } from '../types';
import { calculateOrderTotals, formatINR } from '../utils/pricing';

export function CheckoutPage() {
  const {
    cart,
    appliedCoupon,
    user,
    applyCoupon,
    removeCoupon,
    placeDemoOrder,
  } = useStore();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState(user?.city || '');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const { subtotal, discount, shippingFee, total } = calculateOrderTotals(
    cart,
    appliedCoupon,
    FREE_SHIPPING_THRESHOLD,
  );

  const handleApplyCoupon = () => {
    const res = applyCoupon(couponInput);
    setCouponFeedback(res.message);
  };

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !email.trim() || !address.trim() || !city.trim()) {
      setFormError('Please fill in all required delivery fields.');
      return;
    }
    if (!/^\d{6}$/.test(pincode.trim())) {
      setFormError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    if (!/^\d{10}$/.test(phone.replace(/\D/g, ''))) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setFormError(null);
    const demoCode = Math.floor(100000 + Math.random() * 900000);
    const order: DemoOrderRecord = {
      orderNumber: `DEMO-FV-${demoCode}`,
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      paymentMethod,
      items: [...cart],
      subtotal,
      discount,
      couponCode: appliedCoupon,
      shippingFee,
      total,
    };
    placeDemoOrder(order);
    navigate('/order-confirmation');
  };

  if (cart.length === 0) {
    return (
      <main className="flex-1 px-4 md:px-12 py-12">
        <div className="max-w-2xl mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded p-8 text-center flex flex-col items-center gap-3">
          <h1 className="font-headline text-[30px] font-bold text-light-on-surface uppercase">
            Your Bag Is Empty
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Add at least one jersey to preview the checkout demonstration flow.
          </p>
          <Link
            to="/shop"
            className="mt-2 px-6 py-2.5 bg-light-primary text-light-on-primary rounded font-label text-[13px] font-semibold"
          >
            Browse Jerseys
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 px-4 md:px-12 py-6 md:py-10">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <div className="border-b border-light-outline-variant pb-4">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[12px] text-light-on-surface-variant mb-1.5"
          >
            <Link to="/" className="hover:text-light-primary">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/cart" className="hover:text-light-primary">
              Bag
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface font-medium">Checkout Demonstration</span>
          </nav>
          <h1 className="font-headline text-[32px] md:text-[44px] leading-[34px] md:leading-[46px] font-bold text-light-on-surface uppercase">
            Checkout Demonstration
          </h1>
        </div>

        {/* Clear Demo Notice */}
        <div className="bg-light-surface-container-low border border-light-outline-variant rounded px-4 py-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body text-[12px] md:text-[13px] text-light-on-surface">
            <strong className="font-semibold">Portfolio Storefront Demonstration:</strong> No real
            payment is charged, no live inventory is deducted, and demonstration orders are saved
            only in your browser&apos;s local storage.
          </p>
        </div>

        <form
          onSubmit={handleSubmitOrder}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
        >
          {/* Delivery & Payment Form */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4">
              <h2 className="font-headline text-[20px] font-bold text-light-on-surface border-b border-light-outline-variant pb-2">
                1. Delivery Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Full Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rohan Sharma"
                    className="px-3.5 py-2.5 bg-light-surface-container-low border border-light-outline-variant rounded text-[13px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Email Address *
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rohan@example.com"
                    className="px-3.5 py-2.5 bg-light-surface-container-low border border-light-outline-variant rounded text-[13px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Mobile Number (10 digits) *
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="px-3.5 py-2.5 bg-light-surface-container-low border border-light-outline-variant rounded text-[13px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    PIN Code (6 digits) *
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="400001"
                    className="px-3.5 py-2.5 bg-light-surface-container-low border border-light-outline-variant rounded text-[13px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  Street Address &amp; Apartment *
                </span>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Flat No., Street, Landmark"
                  className="px-3.5 py-2.5 bg-light-surface-container-low border border-light-outline-variant rounded text-[13px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  City / State *
                </span>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Mumbai, Maharashtra"
                  className="px-3.5 py-2.5 bg-light-surface-container-low border border-light-outline-variant rounded text-[13px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                />
              </label>
            </section>

            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4">
              <h2 className="font-headline text-[20px] font-bold text-light-on-surface border-b border-light-outline-variant pb-2">
                2. Payment Method (Demo)
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {(
                  [
                    { id: 'UPI', label: 'UPI (GPay / PhonePe)', desc: 'Simulated instant approval' },
                    { id: 'Card', label: 'Debit / Credit Card', desc: 'Simulated card flow' },
                    { id: 'COD', label: 'Cash on Delivery', desc: 'Simulated pay on arrival' },
                  ] as const
                ).map((opt) => {
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`text-left p-3 rounded border transition-colors ${
                        active
                          ? 'border-light-primary bg-light-surface-container-low ring-1 ring-light-primary'
                          : 'border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      <p className="font-label text-[13px] font-semibold text-light-on-surface">
                        {opt.label}
                      </p>
                      <p className="font-body text-[11px] text-light-on-surface-variant mt-0.5">
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4 lg:sticky lg:top-24">
            <h2 className="font-headline text-[20px] font-bold text-light-on-surface border-b border-light-outline-variant pb-2">
              Order Summary
            </h2>

            <div className="flex flex-col gap-2.5 max-h-64 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.customName || ''}-${item.customNumber || ''}`}
                  className="flex items-center gap-3 border-b border-light-outline-variant pb-2.5 last:border-b-0"
                >
                  <SafeImage
                    src={item.img}
                    alt={item.name}
                    fallbackLabel={item.name}
                    className="w-12 h-14 object-contain bg-light-surface-container-low rounded p-1 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-title text-[13px] font-semibold text-light-on-surface truncate">
                      {item.name}
                    </p>
                    <p className="font-label text-[11px] text-light-on-surface-variant">
                      {item.jerseyVersion} · Size {item.size} ({formatINR(item.price)}) × {item.qty}
                      {item.customName || item.customNumber
                        ? ` · ${item.customName || ''} #${item.customNumber || ''}`
                        : ''}
                    </p>
                  </div>
                  <span className="font-mono text-[13px] font-semibold text-light-on-surface tabular-nums">
                    {formatINR(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant">
              <label className="flex-1">
                <span className="sr-only">Coupon code</span>
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="FOOTBALL10 or MATCHDAY15"
                  className="w-full px-3 py-2 bg-light-surface-container-low border border-light-outline-variant rounded text-[12px] text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-3.5 py-2 border border-light-outline-variant rounded font-label text-[12px] font-semibold hover:border-light-primary"
              >
                Apply
              </button>
            </div>

            {(couponFeedback || appliedCoupon) && (
              <div className="flex items-center justify-between text-[11px] font-label text-light-primary">
                <span>{couponFeedback || `${appliedCoupon} applied`}</span>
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

            <div className="flex flex-col gap-1.5 border-t border-light-outline-variant pt-3 text-[13px]">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Subtotal</span>
                <span className="font-mono tabular-nums">{formatINR(subtotal)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-light-primary">
                  <span>Discount ({appliedCoupon})</span>
                  <span className="font-mono tabular-nums">−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Express Shipping</span>
                <span className="font-mono text-light-primary tabular-nums">
                  {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-light-outline-variant pt-2.5 mt-1">
                <span className="font-label text-[14px] font-bold text-light-on-surface">
                  Demo Total
                </span>
                <span className="font-mono text-[18px] font-bold text-light-on-surface tabular-nums">
                  {formatINR(total)}
                </span>
              </div>
            </div>

            {formError && (
              <p role="alert" className="font-label text-[12px] text-light-error font-semibold">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-light-primary text-light-on-primary rounded hover:bg-light-primary-container transition-colors font-label text-[14px] font-semibold inline-flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Place Demo Order</span>
            </button>
          </aside>
        </form>
      </div>
    </main>
  );
}
