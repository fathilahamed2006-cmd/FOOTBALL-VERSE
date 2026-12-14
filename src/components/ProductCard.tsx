import { useRef } from 'react';
import { Heart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import type { JerseySize, Product } from '../types';
import {
  formatINR,
  getDefaultDisplaySize,
  getVariantOriginalPrice,
  getVariantPrice,
  isSizeAvailable,
} from '../utils/pricing';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

const CARD_SIZES: JerseySize[] = ['S', 'M', 'L', 'XL'];

export function ProductCard({ product }: ProductCardProps) {
  const { wishlistIds, toggleWishlist, getSelectedSize, setSelectedSize, addToBag, buyNow } =
    useStore();
  const navigate = useNavigate();
  const isBuyingRef = useRef(false);
  const isWishlisted = wishlistIds.includes(product.id);

  const explicitSize = getSelectedSize(product.id);
  const selectedSize =
    explicitSize && isSizeAvailable(product, explicitSize)
      ? explicitSize
      : getDefaultDisplaySize(product);

  const variantPrice = getVariantPrice(product, selectedSize);
  const originalPrice = getVariantOriginalPrice(product, selectedSize);
  const canPurchase = isSizeAvailable(product, selectedSize);

  const handleBuyNow = () => {
    if (isBuyingRef.current) return;
    isBuyingRef.current = true;
    const ok = buyNow(product, canPurchase ? selectedSize : null);
    if (ok) {
      navigate('/checkout');
    } else {
      isBuyingRef.current = false;
    }
  };

  const badgeStyle =
    product.badge?.variant === 'error'
      ? 'bg-light-error text-light-on-error'
      : product.badge?.variant === 'tertiary'
        ? 'bg-light-tertiary text-light-on-tertiary'
        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant';

  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col justify-between h-full transition-transform duration-150 hover:-translate-y-0.5">
      <div className="bg-light-surface-container-low aspect-[4/5] w-full p-3 md:p-4 relative overflow-hidden group">
        <Link
          to={`/product/${product.slug}`}
          aria-label={`View ${product.club} ${product.name}`}
          className="w-full h-full block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
        >
          <SafeImage
            src={product.img}
            alt={product.alt}
            fallbackLabel={`${product.club} ${product.shortName}`}
            className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </Link>

        {product.badge && (
          <span
            className={`absolute top-2 left-2 md:top-3 md:left-3 px-1.5 md:px-2 py-0.5 rounded-[2px] uppercase pointer-events-none ${badgeStyle}`}
          >
            <span className="hidden md:inline font-label text-[11px] leading-[14px] tracking-[0.5px] font-medium">
              {product.badge.label}
            </span>
            <span className="md:hidden font-label text-[11px] leading-[14px] tracking-[0.5px] font-medium">
              {product.badge.mobileLabel || product.badge.label}
            </span>
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={`Save ${product.club} ${product.name} to wishlist`}
          aria-pressed={isWishlisted}
          className={`absolute top-2 right-2 md:top-3 md:right-3 w-8 h-8 md:w-9 md:h-9 rounded-full bg-light-surface-container-lowest border flex items-center justify-center transition-colors ${
            isWishlisted
              ? 'border-light-primary text-light-primary'
              : 'border-light-outline-variant text-light-on-surface hover:border-light-primary'
          }`}
        >
          <Heart
            className="w-4 h-4"
            fill={isWishlisted ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="p-2 md:p-4 flex flex-col gap-1 flex-1">
        <p className="font-label text-[11px] leading-[14px] tracking-[0.5px] font-medium text-light-on-surface-variant uppercase truncate">
          <span className="hidden md:inline">{product.fitLabel}</span>
          <span className="md:hidden">{product.mobileFitLabel || product.fitLabel}</span>
        </p>
        <h3 className="font-title text-[14px] md:text-[15px] leading-[20px] md:leading-[22px] font-semibold text-light-on-surface">
          <Link
            to={`/product/${product.slug}`}
            className="hover:text-light-primary transition-colors"
          >
            <span className="hidden md:inline">{product.name}</span>
            <span className="md:hidden">{product.shortName}</span>
          </Link>
        </h3>
        <div className="flex items-baseline gap-1.5 mt-auto pt-1">
          <span className="font-mono text-[13px] md:text-[14px] leading-[18px] tracking-[0.1px] font-semibold text-light-on-surface tabular-nums">
            {formatINR(variantPrice)}
          </span>
          {originalPrice && (
            <span className="font-mono text-[12px] leading-[18px] tracking-[0.1px] font-medium text-light-on-surface-variant line-through tabular-nums">
              {formatINR(originalPrice)}
            </span>
          )}
        </div>
      </div>

      <footer className="px-2 pb-2 md:px-4 md:pb-4 flex flex-col gap-1.5">
        <div className="grid grid-cols-4 gap-1 md:gap-1.5" role="group" aria-label="Select size">
          {CARD_SIZES.map((size) => {
            const available = isSizeAvailable(product, size);
            const active = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                disabled={!available}
                aria-pressed={active}
                title={available ? `Size ${size} — ${formatINR(getVariantPrice(product, size))}` : `Size ${size} Out of stock`}
                onClick={() => setSelectedSize(product.id, size)}
                className={`py-1.5 md:py-1 rounded-[2px] border font-label text-[11px] leading-[14px] tracking-[0.5px] font-medium transition-colors ${
                  !available
                    ? 'border-light-outline-variant bg-light-surface-container text-light-on-surface-variant/45 line-through cursor-not-allowed'
                    : active
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            disabled={!canPurchase}
            onClick={() => addToBag(product, selectedSize)}
            className="w-full py-2 md:py-2.5 bg-light-surface-container-low hover:bg-light-surface-container text-light-on-surface border border-light-outline-variant hover:border-light-primary rounded transition-colors duration-150 whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold">
              {canPurchase ? 'Add' : 'Out of Stock'}
            </span>
          </button>
          <button
            type="button"
            disabled={!canPurchase}
            onClick={handleBuyNow}
            className="w-full py-2 md:py-2.5 bg-light-primary hover:bg-light-primary-container text-light-on-primary rounded transition-colors duration-150 whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold">
              Buy Now
            </span>
          </button>
        </div>
      </footer>
    </article>
  );
}
