import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, RefreshCw, Ruler, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD, PRODUCTS } from '../data/catalog';
import { ALL_JERSEY_SIZES, type JerseySize } from '../types';
import {
  formatINR,
  formatPriceRange,
  getSizeStockCount,
  getVariantOriginalPrice,
  getVariantPrice,
  isSizeAvailable,
} from '../utils/pricing';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    wishlistIds,
    toggleWishlist,
    getSelectedSize,
    setSelectedSize,
    addToBag,
    setSizeGuideOpen,
    setCartDrawerOpen,
  } = useStore();

  const product = useMemo(() => PRODUCTS.find((p) => p.slug === slug), [slug]);

  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [customName, setCustomName] = useState('');
  const [customNumber, setCustomNumber] = useState('');
  const [justAdded, setJustAdded] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const sizeSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveGalleryIdx(0);
    setQty(1);
    setCustomName('');
    setCustomNumber('');
    setJustAdded(false);
    setSizeError(false);
  }, [slug]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameClubOrCat = PRODUCTS.filter(
      (p) =>
        p.id !== product.id &&
        (p.clubSlug === product.clubSlug || p.jerseyVersion === product.jerseyVersion),
    );
    return sameClubOrCat.slice(0, 4);
  }, [product]);

  if (!product) {
    return (
      <main className="flex-1 px-4 md:px-12 py-12">
        <div className="max-w-3xl mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded p-8 md:p-12 text-center flex flex-col items-center gap-4">
          <span className="font-label text-[11px] uppercase tracking-widest text-light-primary font-semibold">
            Kit Not Found
          </span>
          <h1 className="font-headline text-[32px] md:text-[42px] font-bold text-light-on-surface uppercase">
            Jersey Unavailable
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant max-w-md">
            The kit you are looking for could not be found in our active catalog. Browse our full
            collection of club, national, retro, and match set jerseys.
          </p>
          <Link
            to="/shop"
            className="px-6 py-3 bg-light-primary text-light-on-primary rounded font-label text-[13px] font-semibold hover:bg-light-primary-container transition-colors"
          >
            Browse All Jerseys
          </Link>
        </div>
      </main>
    );
  }

  const storedSelection = getSelectedSize(product.id);
  const selectedSize: JerseySize | null =
    storedSelection && isSizeAvailable(product, storedSelection) ? storedSelection : null;

  const activeUnitPrice = selectedSize ? getVariantPrice(product, selectedSize) : null;
  const activeOriginalPrice = selectedSize
    ? getVariantOriginalPrice(product, selectedSize)
    : undefined;
  const activeStockCount = selectedSize ? getSizeStockCount(product, selectedSize) : 0;

  const isWishlisted = wishlistIds.includes(product.id);
  const activeGalleryItem = product.gallery[activeGalleryIdx] || product.gallery[0];

  const badgeStyle =
    product.badge?.variant === 'error'
      ? 'bg-light-error text-light-on-error'
      : product.badge?.variant === 'tertiary'
        ? 'bg-light-tertiary text-light-on-tertiary'
        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant';

  const stockBadgeColor =
    product.stockStatus === 'In Stock'
      ? 'text-light-primary bg-light-surface-container-low border-light-outline-variant'
      : product.stockStatus === 'Low Stock'
        ? 'text-light-error bg-light-surface-container-low border-light-outline-variant'
        : 'text-light-tertiary bg-light-surface-container-low border-light-outline-variant';

  const handleSelectSize = (sz: JerseySize) => {
    if (!isSizeAvailable(product, sz)) return;
    setSelectedSize(product.id, sz);
    setSizeError(false);
    setJustAdded(false);
  };

  const handleAddToBag = () => {
    if (!selectedSize) {
      setSizeError(true);
      sizeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const cleanName = customName.trim().toUpperCase().slice(0, 12) || undefined;
    const cleanNum = customNumber.replace(/\D/g, '').slice(0, 2) || undefined;
    const added = addToBag(product, selectedSize, qty, cleanName, cleanNum);
    if (added) {
      setSizeError(false);
      setJustAdded(true);
    }
  };

  return (
    <main className="flex-1 px-4 md:px-12 pt-5 pb-24 md:py-10">
      <div className="max-w-7xl mx-auto flex flex-col gap-10 md:gap-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[12px] text-light-on-surface-variant border-b border-light-outline-variant pb-3"
        >
          <Link to="/" className="hover:text-light-primary">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/shop" className="hover:text-light-primary">
            Shop
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={`/collections/club/${product.clubSlug}`} className="hover:text-light-primary">
            {product.club}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-light-on-surface font-medium truncate">{product.shortName}</span>
        </nav>

        {/* Product Detail 12-Col Split */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start">
          {/* Left Gallery (7 cols) */}
          <div className="md:col-span-7 flex flex-col gap-3">
            <div className="relative aspect-[4/5] w-full bg-light-surface-container-low border border-light-outline-variant rounded overflow-hidden p-6 md:p-10 flex items-center justify-center">
              <div className="w-full h-full overflow-hidden flex items-center justify-center">
                <SafeImage
                  src={activeGalleryItem?.src || product.img}
                  alt={`${product.club} ${product.name} — ${activeGalleryItem?.label || 'Front View'}`}
                  fallbackLabel={product.name}
                  className={`w-full h-full object-contain transition-transform duration-300 ${
                    activeGalleryItem?.scaleClass || 'scale-100'
                  }`}
                />
              </div>

              {product.badge && (
                <span
                  className={`absolute top-3 left-3 px-2 py-0.5 rounded-[2px] uppercase font-label text-[11px] font-medium ${badgeStyle}`}
                >
                  {product.badge.label}
                </span>
              )}

              <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-[2px] bg-light-surface-container-lowest/90 border border-light-outline-variant font-label text-[11px] font-medium text-light-on-surface">
                {activeGalleryItem?.label}
              </span>
            </div>

            {/* Thumbnail Strip */}
            <div className="grid grid-cols-4 gap-2 md:gap-3" role="tablist" aria-label="Jersey views">
              {product.gallery.map((item, idx) => {
                const active = idx === activeGalleryIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveGalleryIdx(idx)}
                    className={`bg-light-surface-container-low border rounded p-2 flex flex-col items-center gap-1.5 transition-colors ${
                      active
                        ? 'border-light-primary ring-1 ring-light-primary'
                        : 'border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    <div className="aspect-square w-full overflow-hidden rounded-[2px] bg-light-surface-container-lowest p-1">
                      <SafeImage
                        src={item.src}
                        alt={item.label}
                        fallbackLabel={item.label}
                        className={`w-full h-full object-contain ${item.scaleClass || ''}`}
                      />
                    </div>
                    <span className="font-label text-[10px] md:text-[11px] font-medium text-light-on-surface truncate w-full text-center">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Purchase Column (5 cols) */}
          <div className="md:col-span-5 flex flex-col gap-5 md:sticky md:top-24">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <Link
                  to={`/collections/club/${product.clubSlug}`}
                  className="font-label text-[12px] font-semibold uppercase tracking-wider text-light-primary hover:underline"
                >
                  {product.club} · {product.season}
                </Link>
                <span
                  className={`px-2 py-0.5 border rounded-[2px] font-label text-[11px] font-semibold ${stockBadgeColor}`}
                >
                  {product.stockStatus}
                </span>
              </div>

              <h1 className="font-headline text-[30px] md:text-[38px] leading-[32px] md:leading-[40px] font-bold text-light-on-surface uppercase">
                {product.name}
              </h1>

              <p className="font-label text-[12px] font-medium uppercase tracking-wider text-light-on-surface-variant">
                {product.jerseyVersion} · {product.kitType}
              </p>

              {/* Dynamic Price Display */}
              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <span
                  data-testid="pdp-active-price"
                  className="font-mono text-[24px] leading-[28px] font-bold text-light-on-surface tabular-nums"
                >
                  {activeUnitPrice !== null ? formatINR(activeUnitPrice) : formatPriceRange(product)}
                </span>
                {activeOriginalPrice && activeUnitPrice !== null && (
                  <>
                    <span className="font-mono text-[15px] text-light-on-surface-variant line-through tabular-nums">
                      {formatINR(activeOriginalPrice)}
                    </span>
                    <span className="font-label text-[11px] font-semibold text-light-primary uppercase">
                      Save {formatINR(activeOriginalPrice - activeUnitPrice)}
                    </span>
                  </>
                )}
              </div>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                {selectedSize
                  ? `Showing exact price for Size ${selectedSize} · Free shipping demo threshold over ${formatINR(FREE_SHIPPING_THRESHOLD)}`
                  : `Size-based pricing · Select an available size below to confirm your exact price`}
              </p>
            </div>

            <p className="font-body text-[14px] leading-[21px] text-light-on-surface text-pretty border-t border-light-outline-variant pt-4">
              {product.description}
            </p>

            {/* Size Selector */}
            <div
              ref={sizeSectionRef}
              className={`flex flex-col gap-2 border-t pt-4 ${
                sizeError ? 'border-light-error' : 'border-light-outline-variant'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-[12px] font-semibold uppercase tracking-wider text-light-on-surface">
                  Select Size:{' '}
                  <span className={selectedSize ? 'text-light-primary' : 'text-light-error'}>
                    {selectedSize ? `${selectedSize} (${activeStockCount} available)` : 'Required'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 font-label text-[12px] font-semibold text-light-primary hover:underline"
                >
                  <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Size &amp; Fit Guide</span>
                </button>
              </div>

              <div className="grid grid-cols-5 gap-2" role="group" aria-label="Choose jersey size">
                {ALL_JERSEY_SIZES.map((sz) => {
                  const inCatalog = product.availableSizes.includes(sz);
                  const available = isSizeAvailable(product, sz);
                  const active = selectedSize === sz;
                  const szPrice = getVariantPrice(product, sz);

                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={!available}
                      aria-pressed={active}
                      aria-label={
                        available
                          ? `Size ${sz}, ${formatINR(szPrice)}`
                          : `Size ${sz}, unavailable`
                      }
                      onClick={() => handleSelectSize(sz)}
                      className={`py-2 px-1 rounded border flex flex-col items-center justify-center gap-0.5 transition-colors ${
                        !available
                          ? 'border-light-outline-variant bg-light-surface-container text-light-on-surface-variant/45 line-through cursor-not-allowed'
                          : active
                            ? 'border-light-primary bg-light-primary text-light-on-primary ring-1 ring-light-primary'
                            : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      <span className="font-label text-[13px] font-semibold">{sz}</span>
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          active ? 'text-light-on-primary/90' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {available ? formatINR(szPrice) : inCatalog ? 'Out' : 'N/A'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {sizeError && (
                <p role="alert" className="font-label text-[12px] font-semibold text-light-error">
                  Please select an available size before adding this kit to your bag.
                </p>
              )}
            </div>

            {/* Optional Name & Number Personalization */}
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-label text-[12px] font-semibold text-light-on-surface uppercase tracking-wider">
                  Matchday Personalization (Optional)
                </span>
                <span className="font-mono text-[11px] text-light-primary font-semibold">
                  Complimentary
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="col-span-2">
                  <span className="sr-only">Custom back name</span>
                  <input
                    type="text"
                    maxLength={12}
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value.toUpperCase())}
                    placeholder="NAME (E.G. BELLINGHAM)"
                    className="w-full px-3 py-2 bg-light-surface-container-lowest border border-light-outline-variant rounded text-[12px] uppercase font-mono text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                  />
                </label>
                <label className="col-span-1">
                  <span className="sr-only">Custom jersey number</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={customNumber}
                    onChange={(e) => setCustomNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="NO. (10)"
                    className="w-full px-3 py-2 bg-light-surface-container-lowest border border-light-outline-variant rounded text-[12px] font-mono text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                  />
                </label>
              </div>
            </div>

            {/* Purchase Summary */}
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-3.5 flex flex-col gap-1.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant">Edition</span>
                <span className="font-label font-semibold text-light-on-surface">
                  {product.jerseyVersion}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant">Selected Size</span>
                <span className="font-label font-semibold text-light-on-surface">
                  {selectedSize ? `Size ${selectedSize}` : 'Please choose a size'}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-light-outline-variant pt-1.5 mt-0.5">
                <span className="font-label font-semibold text-light-on-surface">
                  {selectedSize ? `Subtotal (${qty} × ${formatINR(activeUnitPrice!)})` : 'Price Range'}
                </span>
                <span className="font-mono text-[14px] font-bold text-light-primary tabular-nums">
                  {activeUnitPrice !== null
                    ? formatINR(activeUnitPrice * qty)
                    : formatPriceRange(product)}
                </span>
              </div>
            </div>

            {/* Quantity & Primary Actions */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-stretch gap-2">
                <div
                  className="inline-flex items-center border border-light-outline-variant bg-light-surface-container-lowest rounded shrink-0"
                  aria-label="Quantity selector"
                >
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-11 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-mono text-[14px] font-semibold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-11 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToBag}
                  className="flex-1 h-11 bg-light-primary text-light-on-primary rounded hover:bg-light-primary-container transition-colors font-label text-[13px] md:text-[14px] font-semibold inline-flex items-center justify-center gap-2 px-3"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {selectedSize && activeUnitPrice !== null
                      ? `Add Size ${selectedSize} · ${formatINR(activeUnitPrice * qty)}`
                      : 'Select Size to Add'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={isWishlisted ? 'Remove from saved kits' : 'Save kit to wishlist'}
                  aria-pressed={isWishlisted}
                  className={`w-11 h-11 rounded border flex items-center justify-center transition-colors shrink-0 ${
                    isWishlisted
                      ? 'border-light-primary bg-light-surface-container-low text-light-primary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  <Heart
                    className="w-5 h-5"
                    fill={isWishlisted ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {justAdded && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCartDrawerOpen(true)}
                    className="py-2.5 border border-light-primary text-light-primary rounded font-label text-[12px] font-semibold hover:bg-light-surface-container-low transition-colors"
                  >
                    Open Bag Drawer
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/checkout')}
                    className="py-2.5 bg-light-inverse-surface text-light-inverse-on-surface rounded font-label text-[12px] font-semibold hover:opacity-90 transition-opacity"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              )}
            </div>

            {/* Technical Specifications & Guarantees */}
            <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-label text-[12px] font-semibold text-light-on-surface">
                    Fabric &amp; Construction
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant">
                    {product.fabric}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-label text-[12px] font-semibold text-light-on-surface">
                    Demo Dispatch Preview
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant">
                    Simulated shipping fee is waived automatically over {formatINR(FREE_SHIPPING_THRESHOLD)}.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <RefreshCw className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-label text-[12px] font-semibold text-light-on-surface">
                    Size &amp; Fit Guidance
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant">
                    Switch sizes anytime in your bag before placing a demo order.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Jerseys */}
        {relatedProducts.length > 0 && (
          <section className="flex flex-col gap-4 border-t border-light-outline-variant pt-8">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[22px] md:text-[28px] font-bold text-light-on-surface">
                More Kits You May Like
              </h2>
              <Link
                to="/shop"
                className="font-label text-[12px] font-semibold text-light-primary hover:underline"
              >
                View All Kits
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 items-stretch">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Mobile Purchase Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-title text-[13px] font-semibold text-light-on-surface truncate">
            {product.shortName} {selectedSize ? `(Size ${selectedSize})` : '(Choose Size)'}
          </p>
          <p className="font-mono text-[13px] font-bold text-light-primary tabular-nums">
            {activeUnitPrice !== null ? formatINR(activeUnitPrice * qty) : formatPriceRange(product)}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddToBag}
          className="px-5 py-2.5 bg-light-primary text-light-on-primary rounded font-label text-[13px] font-semibold whitespace-nowrap shrink-0"
        >
          {selectedSize ? `+ Add · ${selectedSize}` : 'Select Size'}
        </button>
      </div>
    </main>
  );
}
