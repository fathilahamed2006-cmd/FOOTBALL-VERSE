import { CheckCircle2, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/pricing';

export function OrderConfirmationPage() {
  const { lastDemoOrder } = useStore();

  if (!lastDemoOrder) {
    return (
      <main className="flex-1 px-4 md:px-12 py-12">
        <div className="max-w-2xl mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded p-8 text-center flex flex-col items-center gap-3">
          <h1 className="font-headline text-[30px] font-bold text-light-on-surface uppercase">
            No Recent Demo Order
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Place a demonstration order from the checkout page to view its confirmation summary.
          </p>
          <div className="flex items-center gap-3 mt-2">
            <Link
              to="/shop"
              className="px-6 py-2.5 bg-light-primary text-light-on-primary rounded font-label text-[13px] font-semibold"
            >
              Browse Jerseys
            </Link>
            <Link
              to="/account"
              className="px-6 py-2.5 border border-light-outline-variant rounded font-label text-[13px] font-semibold text-light-on-surface hover:border-light-primary"
            >
              View Account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 px-4 md:px-12 py-8 md:py-12">
      <div className="max-w-3xl mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 md:p-8 flex flex-col gap-6">
        <div className="flex items-start gap-3 border-b border-light-outline-variant pb-5">
          <CheckCircle2 className="w-8 h-8 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <span className="font-label text-[11px] font-semibold uppercase tracking-widest text-light-primary">
              Demo Order Recorded
            </span>
            <h1 className="font-headline text-[28px] md:text-[36px] leading-[32px] md:leading-[40px] font-bold text-light-on-surface uppercase mt-0.5">
              Thank You, {lastDemoOrder.customerName}
            </h1>
            <p className="font-mono text-[13px] text-light-on-surface-variant mt-1">
              Reference ID: {lastDemoOrder.orderNumber}
            </p>
          </div>
        </div>

        <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-3.5 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body text-[12px] text-light-on-surface">
            This is a simulated confirmation for the Football Verse storefront demonstration. No
            real charge or physical shipment was created.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px]">
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-4">
            <h2 className="font-label text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant mb-1.5">
              Delivery Summary
            </h2>
            <p className="font-semibold text-light-on-surface">{lastDemoOrder.customerName}</p>
            <p className="text-light-on-surface-variant">{lastDemoOrder.address}</p>
            <p className="text-light-on-surface-variant">
              {lastDemoOrder.city} — {lastDemoOrder.pincode}
            </p>
            <p className="text-light-on-surface-variant mt-1">
              {lastDemoOrder.email} · {lastDemoOrder.phone}
            </p>
          </div>

          <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-4">
            <h2 className="font-label text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant mb-1.5">
              Payment &amp; Totals (Demo)
            </h2>
            <p className="text-light-on-surface">
              Method: <span className="font-semibold">{lastDemoOrder.paymentMethod}</span>
            </p>
            <p className="text-light-on-surface-variant mt-1">
              Subtotal: {formatINR(lastDemoOrder.subtotal)}
            </p>
            {lastDemoOrder.couponCode && (
              <p className="text-light-primary">
                Coupon ({lastDemoOrder.couponCode}): −{formatINR(lastDemoOrder.discount)}
              </p>
            )}
            <p className="text-light-on-surface-variant">
              Shipping: {lastDemoOrder.shippingFee === 0 ? 'FREE' : formatINR(lastDemoOrder.shippingFee)}
            </p>
            <p className="font-mono text-[15px] font-bold text-light-on-surface mt-2">
              Total: {formatINR(lastDemoOrder.total)}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <h2 className="font-label text-[12px] font-semibold uppercase tracking-wider text-light-on-surface">
            Kits in This Demo Order
          </h2>
          {lastDemoOrder.items.map((item) => (
            <div
              key={`${item.productId}-${item.size}-${item.customName || ''}-${item.customNumber || ''}`}
              className="flex items-center gap-3 border border-light-outline-variant rounded p-3"
            >
              <SafeImage
                src={item.img}
                alt={item.name}
                fallbackLabel={item.name}
                className="w-12 h-14 object-contain bg-light-surface-container-low rounded p-1 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-title text-[14px] font-semibold text-light-on-surface truncate">
                  {item.name}
                </p>
                <p className="font-label text-[12px] text-light-on-surface-variant">
                  {item.jerseyVersion} · Size {item.size} ({formatINR(item.price)}) × {item.qty}
                  {item.customName || item.customNumber
                    ? ` · ${item.customName || ''} #${item.customNumber || ''}`
                    : ''}
                </p>
              </div>
              <span className="font-mono text-[13px] font-semibold tabular-nums">
                {formatINR(item.price * item.qty)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
          <Link
            to="/account"
            className="w-full sm:w-auto px-6 py-2.5 border border-light-outline-variant rounded text-center font-label text-[13px] font-semibold text-light-on-surface hover:border-light-primary"
          >
            View Order in Account
          </Link>
          <Link
            to="/shop"
            className="w-full sm:w-auto px-6 py-2.5 bg-light-primary text-light-on-primary rounded text-center font-label text-[13px] font-semibold hover:bg-light-primary-container"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
